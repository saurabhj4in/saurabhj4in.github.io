import { hierarchy, tree } from 'd3-hierarchy';
import type { FNode, Graph } from './graph.ts';

// Three columns only: root, branch, item. Widths are the most a label may take.
export const COLUMNS = [{ x: 0, w: 232 }, { x: 272, w: 172 }, { x: 492, w: 250 }];
export const FULL_WIDTH = COLUMNS[2].x + COLUMNS[2].w;

export interface Placed {
  node: FNode;
  depth: number;
  x: number; // left edge
  y: number; // vertical centre
  w: number;
  pos: number; // position among siblings, from 1
  size: number;
}

/** Visible nodes in reading order (parents before children), with tidy left-to-right positions. */
export function layout(g: Graph, open: ReadonlySet<string>, row = 38): Placed[] {
  const root = hierarchy(g.byId.get('me')!, (n) => (open.has(n.id) ? g.shown(n.id) : null));
  const placed = tree<FNode>().nodeSize([row, 1]).separation(() => 1)(root);
  const out: Placed[] = [];
  placed.eachBefore((p) => {
    const siblings = p.parent?.children ?? [p];
    const column = COLUMNS[Math.min(p.depth, COLUMNS.length - 1)];
    out.push({ node: p.data, depth: p.depth, x: column.x, y: p.x, w: column.w, pos: siblings.indexOf(p) + 1, size: siblings.length });
  });
  return out;
}
