import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { buildGraph, grouped, search, validate, type FNode } from '../src/framework/graph.ts';
import { layout } from '../src/framework/layout.ts';

const dir = new URL('../src/content/', import.meta.url);
const read = (f: string) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
const site = read('site.json');
const files = readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'site.json' && f !== 'root.json');
const branches: FNode[][] = files.map(read);
const nodes: FNode[] = [...read('root.json'), ...site.branches.flatMap((id: string) => branches.find((b) => b[0].id === id) ?? [])];
const g = buildGraph(nodes);

test('content is valid', () => assert.deepEqual(validate(nodes), []));

test('every content file is listed and imported', () => {
  assert.deepEqual([...site.branches].sort(), files.map((f) => f.replace('.json', '')).sort());
  const index = readFileSync(new URL('index.ts', dir), 'utf8');
  for (const f of files) assert.ok(index.includes(`./${f}`), `${f} is not imported`);
});

const branchesOpen = g.shown('me').filter((n) => n.type === 'category').map((n) => n.id);

test('the tree is never deeper than root, branch, item', () => {
  for (const b of branchesOpen) for (const p of layout(g, new Set(['me', b]))) assert.ok(p.depth <= 2, p.node.id);
});

test('any open branch fits a laptop screen without overlaps', () => {
  for (const b of branchesOpen) {
    const placed = layout(g, new Set(['me', b]));
    const ys = placed.map((p) => p.y);
    assert.ok(Math.max(...ys) - Math.min(...ys) + 38 <= 640, `${b} is too tall`);
    const columns = new Map<number, number[]>();
    for (const p of placed) (columns.get(p.x) ?? columns.set(p.x, []).get(p.x)!).push(p.y);
    for (const c of columns.values()) {
      c.sort((x, y) => x - y);
      for (let i = 1; i < c.length; i++) assert.ok(c[i] - c[i - 1] >= 38, 'rows overlap');
    }
  }
});

test('only well-evidenced skills get a node; the rest stand under "Other skills"', () => {
  for (const n of g.shown('skills')) if (n.level !== undefined) assert.ok(n.pinned || g.related(n.id).length >= 2, n.title);
  assert.equal(g.anchor('skills/gcp'), 'skills/other');
  assert.equal(g.anchor('skills/aws'), 'skills/aws');
  assert.equal(g.anchor('about'), 'me');
});

test('tree labels are short enough to tell apart', () => {
  for (const b of branchesOpen) {
    const labels = g.shown(b).map((n) => n.short ?? n.title);
    assert.equal(new Set(labels).size, labels.length);
    for (const l of labels) assert.ok(l.length <= 34, l);
  }
});

test('search ranks titles first, matches partial words and groups by kind', () => {
  assert.equal(search(g, 'aws')[0].title, 'AWS');
  assert.equal(search(g, 'dockpro')[0].title, 'DockProber');
  assert.ok(search(g, 'iso 27001').length > 1);
  assert.deepEqual(search(g, 'kafka'), []);
  assert.deepEqual(search(g, '   '), []);
  for (const group of grouped(g, search(g, 'security'))) assert.ok(group.items.length <= 3);
});

test('relations work in both directions', () => {
  const cert = g.related('skills/aws').find((n) => n.title === 'AWS SAA');
  assert.ok(cert);
  assert.ok(g.related(cert.id).some((n) => n.id === 'skills/aws'));
});
