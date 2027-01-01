import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { buildGraph, search, validate, type FNode } from '../src/framework/graph.ts';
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

test('no two boxes overlap with every branch open', () => {
  const all = layout(g, new Set(nodes.map((n) => n.id)));
  assert.equal(all.length, nodes.length);
  const columns = new Map<number, number[]>();
  for (const p of all) (columns.get(p.x) ?? columns.set(p.x, []).get(p.x)!).push(p.y);
  for (const ys of columns.values()) {
    ys.sort((a, b) => a - b);
    for (let i = 1; i < ys.length; i++) assert.ok(ys[i] - ys[i - 1] >= 38, 'rows overlap');
  }
});

test('search ranks titles first and matches partial words', () => {
  assert.equal(search(g, 'aws')[0].title, 'AWS');
  assert.equal(search(g, 'dockpro')[0].title, 'DockProber');
  assert.ok(search(g, 'iso 27001').length > 1);
  assert.deepEqual(search(g, 'kafka'), []);
  assert.deepEqual(search(g, '   '), []);
});

test('relations work in both directions', () => {
  const aws = 'cloud-devsecops/cloud-platforms/aws';
  const cert = g.related(aws).find((n) => n.title === 'AWS SAA');
  assert.ok(cert);
  assert.ok(g.related(cert.id).some((n) => n.id === aws));
});
