import { hierarchy, tree } from 'd3-hierarchy';
import type { FNode, Graph } from './graph.ts';

export const WIDTHS = [140, 200, 200, 210, 270]; // four columns fit beside the panel at 1280px
export const GAP = 46;
const LEFT = WIDTHS.map((_, i) => WIDTHS.slice(0, i).reduce((t, w) => t + w + GAP, 0));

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
  const root = hierarchy(g.byId.get('me')!, (n) => (open.has(n.id) ? g.children(n.id) : null));
  const placed = tree<FNode>().nodeSize([row, 1]).separation(() => 1)(root);
  const out: Placed[] = [];
  placed.eachBefore((p) => {
    const siblings = p.parent?.children ?? [p];
    const depth = Math.min(p.depth, WIDTHS.length - 1);
    out.push({ node: p.data, depth: p.depth, x: LEFT[depth], y: p.x, w: WIDTHS[depth], pos: siblings.indexOf(p) + 1, size: siblings.length });
  });
  return out;
}
