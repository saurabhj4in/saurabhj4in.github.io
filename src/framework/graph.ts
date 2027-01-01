// Pure functions over the flat node list. No React, no imports, so tests can run it directly.
export type NodeType = 'category' | 'info' | 'external';
export interface FNode {
  id: string;
  parentId: string | null;
  type: NodeType;
  title: string;
  subtitle?: string;
  description?: string;
  body?: string[];
  cmd?: string; // how a tool is run
  issuer?: string; // who awarded a certificate
  pinned?: boolean; // draw this skill even with thin evidence
  meta?: string[];
  level?: 'expert' | 'proficient' | 'familiar' | null;
  featured?: boolean;
  short?: string; // tree label when the title is too long
  hidden?: boolean; // reachable from panels, links and search, but not drawn in the tree
  panel?: boolean; // a branch that also opens a panel
  group?: string; // skills only
  entries?: { title: string; meta: string[]; description: string; body: string[] }[]; // education
  contacts?: { label: string; url: string; note?: string }[];
  tags?: string[];
  links?: { label: string; url: string }[];
  media?: string[];
  related?: string[]; // stored on one side only; the reverse is derived
}

export const EVIDENCE = 2;

export function buildGraph(nodes: FNode[]) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const kids = new Map<string, FNode[]>();
  const related = new Map<string, Set<string>>();
  const link = (a: string, b: string) => (related.get(a) ?? related.set(a, new Set()).get(a)!).add(b);
  for (const n of nodes) {
    if (n.parentId) (kids.get(n.parentId) ?? kids.set(n.parentId, []).get(n.parentId)!).push(n);
    for (const r of n.related ?? []) { link(n.id, r); link(r, n.id); }
  }
  const path = (id: string) => {
    const out: FNode[] = [];
    for (let n = byId.get(id); n; n = n.parentId ? byId.get(n.parentId) : undefined) out.unshift(n);
    return out;
  };
  // A skill earns its own node only with enough to show for it.
  const inTree = (n: FNode) => !n.hidden && (n.level === undefined || n.pinned || (related.get(n.id)?.size ?? 0) >= EVIDENCE);
  return {
    nodes,
    byId,
    path,
    inTree,
    shown: (id: string) => (kids.get(id) ?? []).filter(inTree),
    /** The tree node that stands for this one when it has none of its own. */
    anchor: (id: string) => {
      const n = byId.get(id);
      if (!n) return 'me';
      if (inTree(n)) return id;
      if (n.level !== undefined) return 'skills/other';
      return n.parentId && byId.get(n.parentId) && inTree(byId.get(n.parentId)!) ? n.parentId : 'me';
    },
    children: (id: string) => kids.get(id) ?? [],
    related: (id: string) => [...(related.get(id) ?? [])].map((r) => byId.get(r)!),
    branch: (id: string) => path(id)[1]?.id ?? 'root',
  };
}
export type Graph = ReturnType<typeof buildGraph>;

export function validate(nodes: FNode[]) {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const n of nodes) {
    if (ids.has(n.id)) errors.push(`duplicate id ${n.id}`);
    ids.add(n.id);
  }
  const parents = new Set(nodes.map((n) => n.parentId));
  for (const n of nodes) {
    if (n.parentId && !ids.has(n.parentId)) errors.push(`${n.id}: missing parent ${n.parentId}`);
    for (const r of n.related ?? []) if (!ids.has(r)) errors.push(`${n.id}: broken relation ${r}`);
    if (n.type === 'category' && !parents.has(n.id)) errors.push(`${n.id}: category without children`);
    if (n.type !== 'category' && nodes.some((c) => c.parentId === n.id && !c.hidden)) errors.push(`${n.id}: only categories may have visible children`);
    if (n.type === 'external' && !n.links?.length) errors.push(`${n.id}: external node without a link`);
  }
  if (nodes.filter((n) => !n.parentId).length !== 1) errors.push('there must be exactly one root');
  return errors;
}

// Every word must appear somewhere; title matches rank first.
export function search(g: Graph, query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const q = words.join(' ');
  return g.nodes
    .filter((n) => n.id !== 'me' && n.type !== 'category' && n.id !== 'skills/other')
    .map((n) => {
      const title = n.title.toLowerCase();
      const text = [title, n.short, n.description, n.group, ...(n.body ?? []), ...(n.meta ?? []), ...(n.tags ?? []), n.issuer,
        ...(n.entries ?? []).flatMap((e) => [e.title, e.description, ...e.meta, ...e.body]),
        ...(n.contacts ?? []).map((c) => c.label)].join(' ').toLowerCase();
      if (!words.every((w) => text.includes(w))) return null;
      const score = title === q ? 0 : title.startsWith(q) ? 1 : title.includes(q) ? 2 : words.every((w) => title.includes(w)) ? 3 : 4;
      return { n, score };
    })
    .filter((x) => x !== null)
    .sort((a, b) => a.score - b.score)
    .map((x) => x.n);
}

const KINDS: Record<string, string> = {
  skills: 'Skills', experience: 'Experience', projects: 'Projects', writing: 'Articles', credentials: 'Credentials', about: 'About', contact: 'Contact',
};

/** Results by kind, the kind with the best match first, a few of each. */
export function grouped(g: Graph, results: FNode[], each = 3) {
  const groups = new Map<string, FNode[]>();
  for (const n of results) {
    const name = KINDS[g.branch(n.id)] ?? 'Other';
    (groups.get(name) ?? groups.set(name, []).get(name)!).push(n);
  }
  return [...groups].map(([name, all]) => ({ name, items: all.slice(0, each), more: Math.max(0, all.length - each) }));
}
