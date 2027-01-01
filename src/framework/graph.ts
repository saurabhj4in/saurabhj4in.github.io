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
  meta?: string[];
  level?: 'expert' | 'proficient' | 'familiar' | null;
  featured?: boolean;
  tags?: string[];
  links?: { label: string; url: string }[];
  media?: string[];
  related?: string[]; // stored on one side only; the reverse is derived
}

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
  return {
    nodes,
    byId,
    path,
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
    if (n.type !== 'category' && parents.has(n.id)) errors.push(`${n.id}: only categories may have children`);
    if (n.type === 'external' && !n.links?.length) errors.push(`${n.id}: external node without a link`);
  }
  if (nodes.filter((n) => !n.parentId).length !== 1) errors.push('there must be exactly one root');
  return errors;
}

// Every word must appear somewhere; title matches rank first.
export function search(g: Graph, query: string, limit = 8) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const q = words.join(' ');
  return g.nodes
    .map((n) => {
      const title = n.title.toLowerCase();
      const text = [title, n.description, n.subtitle, ...(n.body ?? []), ...(n.meta ?? []), ...(n.tags ?? []),
        ...g.path(n.id).slice(1, -1).map((p) => p.title)].join(' ').toLowerCase();
      if (!words.every((w) => text.includes(w))) return null;
      const score = title === q ? 0 : title.startsWith(q) ? 1 : title.includes(q) ? 2 : words.every((w) => title.includes(w)) ? 3 : 4;
      return { n, score };
    })
    .filter((x) => x !== null)
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((x) => x.n);
}
