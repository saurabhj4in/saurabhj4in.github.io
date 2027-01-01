// Renders mockups.html (static design frames, not the app) from content.json.
// Run: node framework-experiment/mockups.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const nodes = JSON.parse(readFileSync(new URL('content.json', import.meta.url)));
const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
const kids = (id) => nodes.filter((n) => n.parentId === id);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const leaves = (id) => { const k = kids(id); return k.length ? k.reduce((t, c) => t + leaves(c.id), 0) : 1; };
const pathTo = (id) => { const out = []; for (let n = byId[id]; n; n = byId[n.parentId]) out.unshift(n.id); return out; };

const PALETTES = {
  'A · Sage & Ivory': { canvas: '#FAF7EF', surface: '#FFFDF8', ink: '#242A26', muted: '#525C56', accent: '#2F5D46', onaccent: '#FFFDF8', line: '#6F8A76', border: '#CDD3C4', p1: '#DCE8D9', p2: '#E9E2F3', p3: '#F5E7C6', p4: '#F2DFD8' },
  'B · Mushroom & Mauve': { canvas: '#F6F2EE', surface: '#FFFCFA', ink: '#2E2527', muted: '#5F5154', accent: '#6B3A55', onaccent: '#FFFCFA', line: '#93797E', border: '#D9CDCB', p1: '#EADDE0', p2: '#E4D9D0', p3: '#E3E4D6', p4: '#F1E2D3' },
  'C · Pistachio & Lilac': { canvas: '#F8F8F1', surface: '#FFFFFA', ink: '#262432', muted: '#555366', accent: '#4B3F72', onaccent: '#FFFFFA', line: '#7E7A99', border: '#D4D5C8', p1: '#DDEBC9', p2: '#E6DEF2', p3: '#F4E9CF', p4: '#F0DEE4' },
  'D · Butter & Olive': { canvas: '#FDF9EA', surface: '#FFFEF6', ink: '#2D2A1E', muted: '#5B563F', accent: '#565A1F', onaccent: '#FFFEF6', line: '#878454', border: '#DDD7B6', p1: '#F7E9A8', p2: '#E4E7C6', p3: '#F3DFC9', p4: '#E8E2D6' },
  'A dark · Sage at night': { canvas: '#1F2320', surface: '#282D29', ink: '#ECEBE2', muted: '#B9C0B6', accent: '#A9CFB6', onaccent: '#1F2320', line: '#7F9A87', border: '#444C45', p1: '#34443A', p2: '#3B3748', p3: '#48412C', p4: '#4A3833' },
};
const vars = (p) => Object.entries(p).map(([k, v]) => `--${k}:${v}`).join(';');

const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const checks = Object.entries(PALETTES).map(([name, p]) => {
  const pastels = [p.p1, p.p2, p.p3, p.p4, p.surface, p.canvas];
  return { name, p,
    text: Math.min(...pastels.map((b) => ratio(p.ink, b))),
    muted: Math.min(...pastels.map((b) => ratio(p.muted, b))),
    accent: ratio(p.onaccent, p.accent),
    line: ratio(p.line, p.canvas) };
});

const HUE = { about: 'p2', experience: 'p1', 'offensive-appsec': 'p4', 'cloud-devsecops': 'p3', 'grc-compliance': 'p2', 'languages-systems': 'p1', projects: 'p3', credentials: 'p4', writing: 'p2', contact: 'p1' };
const hue = (id) => `var(--${HUE[id.split('/')[0]] ?? 'surface'})`;

// Tidy left-to-right layout: one row per visible leaf, parent centred on its children.
function tree({ open, selected, matches = [], cols = [16, 196, 436, 690, 930], widths = [140, 190, 200, 200, 200], row = 38, w = 920, h = 640, from = 'me' }) {
  const pos = [];
  let y = 0;
  const walk = (id, d) => {
    const shown = open.includes(id) ? kids(id) : [];
    const at = { id, d, y: 0 };
    if (!shown.length) { at.y = y; y += row; } else { const c = shown.map((k) => walk(k.id, d + 1)); at.y = (c[0].y + c.at(-1).y) / 2; }
    pos.push(at);
    return at;
  };
  walk(from, 0);
  h = Math.max(h, y + 100); // room for the toolbar under the last row
  const off = Math.max(20, (h - y) / 2);
  const P = Object.fromEntries(pos.map((p) => [p.id, { ...p, y: p.y + off }]));
  const active = new Set([...(selected ? pathTo(selected) : []), ...matches.flatMap(pathTo)]);
  let edges = '', boxes = '';
  for (const p of Object.values(P)) {
    const n = byId[p.id], par = P[n.parentId];
    const x = cols[p.d], wd = widths[p.d];
    if (par) {
      const x1 = cols[par.d] + widths[par.d], mid = (x1 + x) / 2;
      edges += `<path d="M${x1} ${par.y}C${mid} ${par.y} ${mid} ${p.y} ${x} ${p.y}" class="edge${active.has(p.id) ? ' on' : ''}"/>`;
    }
    const sel = p.id === selected, hit = matches.includes(p.id), isOpen = open.includes(p.id);
    const max = Math.floor((wd - 40) / 7);
    const label = n.title.length > max ? n.title.slice(0, max - 1) + '…' : n.title;
    const fill = sel ? 'var(--accent)' : p.d === 0 ? 'var(--accent)' : n.type === 'category' ? hue(p.id) : 'var(--surface)';
    const ink = sel || p.d === 0 ? 'var(--onaccent)' : 'var(--ink)';
    boxes += `<g><title>${esc(n.title)} — ${n.type}</title><rect x="${x}" y="${p.y - 15}" width="${wd}" height="30" rx="${n.type === 'category' ? 15 : 6}" fill="${fill}" class="node ${n.type}${active.has(p.id) ? ' on' : ''}${hit ? ' hit' : ''}"/>` +
      `<text x="${x + 12}" y="${p.y + 4.5}" fill="${ink}" class="${n.type === 'category' ? 'cat' : ''}">${esc(label)}</text>`;
    if (n.type === 'category' && p.d > 0) boxes += `<circle cx="${x + wd - 15}" cy="${p.y}" r="8" class="toggle"/><text x="${x + wd - 15}" y="${p.y + 4}" class="sign">${isOpen ? '−' : '+'}</text>`;
    if (n.type === 'external') boxes += `<text x="${x + wd - 18}" y="${p.y + 4.5}" fill="${ink}">↗</text>`;
    if (n.type === 'info') boxes += `<circle cx="${x + wd - 14}" cy="${p.y}" r="3" fill="${sel ? ink : 'var(--accent)'}"/>`;
    boxes += '</g>';
  }
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Framework tree mockup">${edges}${boxes}</svg>`;
}

const header = (q = '', view = 'Framework') => `<header class="bar"><div><b>Saurabh Jain</b><small>Security Engineer</small></div>
 <div class="search${q ? ' focus' : ''}">⌕ ${q ? esc(q) + '<i>|</i><span>esc</span>' : '<em>Search skills, projects, certifications…</em><span>/</span>'}</div>
 <div class="seg">${['Framework', 'Profile'].map((v) => `<u class="${v === view ? 'on' : ''}">${v}</u>`).join('')}</div>
 <span class="btn">Résumé ↓</span><span class="btn solid">Contact</span><span class="btn">◐</span></header>`;
const crumbs = (id) => `<div class="crumbs">${pathTo(id).map((i) => esc(byId[i].title)).join(' <i>›</i> ')}</div>`;
const tools = `<div class="tools">${['+', '−', 'Fit', 'Reset', 'Expand 2 levels', 'Collapse', '⛶'].map((t) => `<span>${t}</span>`).join('')}</div>
 <div class="legend"><span><b class="k cat"></b>Category (expands)</span><span><b class="k info"></b>Details (opens panel) •</span><span><b class="k ext"></b>External ↗</span></div>`;

function panel(id) {
  const n = byId[id];
  const groups = {};
  for (const r of n.related) { const t = r.split('/')[0]; (groups[t] ??= []).push(byId[r]); }
  const title = { experience: 'Used at', projects: 'Projects', writing: 'Articles', credentials: 'Certifications', about: 'Also mentioned in' };
  return `<aside class="panel"><div class="close">✕</div><small>${n.skill ? 'Skill' : 'Details'}</small><h3>${esc(n.title)}</h3>
  ${n.level ? `<span class="chip">Self-rated: ${n.level}</span>` : ''}
  ${Object.entries(groups).map(([g, list]) => `<h4>${title[g]}</h4><ul>${list.map((e) => {
    const where = g === 'experience' ? byId[e.parentId].title + ' · ' : '';
    return `<li><a>${esc(where + e.title)}</a></li>`;
  }).join('')}</ul>`).join('')}
  <div class="share">Copy link to this node</div></aside>`;
}

const L1 = kids('me').map((n) => n.id);
const frame = (n, title, note, body, cls = '') => `<section><h2>${n}. ${title}</h2><p>${note}</p><div class="frame ${cls}">${body}</div></section>`;

const desktop = header() + `<div class="canvas">${tree({ open: ['me'], cols: [330, 620], widths: [170, 220], w: 1200, h: 520, row: 44 })}${tools}
  <div class="overview"><b>Recruiter overview</b><span>7+ years · OSCP · 6 certifications</span><span>Now: Security Engineer, ShyftLabs</span><a>Open profile view →</a></div></div>`;
const expanded = header() + crumbs('experience/shyftlabs') + `<div class="canvas">${tree({ open: ['me', 'experience', 'experience/shyftlabs'], selected: 'experience/shyftlabs', cols: [60, 280, 560, 850], widths: [150, 210, 210, 240], w: 1200, h: 560 })}${tools}</div>`;
const detail = header() + crumbs('cloud-devsecops/cloud-platforms/aws') + `<div class="split"><div class="canvas">${tree({ open: ['me', 'cloud-devsecops', 'cloud-devsecops/cloud-platforms'], selected: 'cloud-devsecops/cloud-platforms/aws', cols: [16, 190, 430, 660], widths: [140, 200, 190, 170], w: 850, h: 600 })}</div>${panel('cloud-devsecops/cloud-platforms/aws')}</div>`;

const q = 'docker';
const found = nodes.filter((n) => n.type !== 'category' && [n.title, n.description, ...n.tags, ...(n.body ?? [])].join(' ').toLowerCase().includes(q))
  .sort((a, b) => Number(b.title.toLowerCase().includes(q)) - Number(a.title.toLowerCase().includes(q))).slice(0, 4);
const openFor = [...new Set(found.flatMap((n) => pathTo(n.id).slice(0, -1)))];
const mark = (s) => esc(s).replace(new RegExp(q, 'ig'), '<mark>$&</mark>');
const search = header(q) + `<div class="canvas">${tree({ open: openFor, matches: found.map((n) => n.id), cols: [16, 190, 450, 700], widths: [140, 220, 210, 220], w: 1200, h: 560 })}
 <div class="results"><small>${found.length} results · ↑↓ to move · Enter to open</small>${found.map((n, i) => `<div class="${i ? '' : 'on'}"><b>${mark(n.title)}</b><span>${pathTo(n.id).slice(1, -1).map((p) => esc(byId[p].title)).join(' › ')}</span></div>`).join('')}</div>
 <div class="empty"><small>Empty state</small><b>Nothing matches “kafka”.</b><span>Try AWS, VAPT or ISO 27001, or browse the branches.</span></div></div>`;

const job = (c) => `<article><h4>${esc(byId[c.id].meta[0])} · ${esc(c.title)}</h4><small>${esc(c.meta[1])} · ${esc(c.meta[2])}</small><ul>${kids(c.id).map((b) => `<li>${esc(b.body[0])}</li>`).join('')}</ul></article>`;
const profile = header('', 'Profile') + `<div class="profile"><nav>${L1.map((i) => `<a>${esc(byId[i].title)}</a>`).join('')}</nav><main>
 <h3>Saurabh Jain — Security Engineer</h3><p>${esc(byId.me.description)}</p>
 <h3>Experience</h3>${kids('experience').slice(0, 2).map(job).join('')}
 <h3>Certifications</h3><div class="grid">${kids('credentials/certifications').map((c) => `<div><b>${esc(c.title)}</b><small>${esc(c.description)}</small></div>`).join('')}</div>
 <h3>Projects</h3><div class="grid two">${kids('projects').map((c) => `<div><b>${esc(c.title)}</b><small>${esc(c.description)}</small></div>`).join('')}</div>
 <p class="more">Skills, writing, education and contact follow in the same order as the tree.</p></main></div>`;

const tablet = `<div class="device tablet">${header()}<div class="canvas">${tree({ open: ['me', 'offensive-appsec', 'offensive-appsec/testing'], selected: 'offensive-appsec/testing', cols: [8, 160, 368, 566], widths: [130, 176, 166, 190], w: 768, h: 640, row: 48 })}</div><div class="sheet"><b>Testing</b><span>6 skills · tap one for evidence</span></div></div>`;

const row = (n, depth, state = '') => `<div class="row ${state}" style="padding-left:${14 + depth * 18}px"><span>${n.type === 'category' ? (state.includes('open') ? '▾' : '▸') : n.type === 'external' ? '↗' : '•'}</span><b>${esc(n.title)}</b>${n.type === 'category' ? `<small>${leaves(n.id)}</small>` : ''}</div>`;
const mList = L1.map((id) => row(byId[id], 0, id === 'experience' ? 'open' : '') + (id === 'experience' ? kids(id).map((o, i) => row(o, 1, i ? '' : 'open') + (i ? '' : kids(o.id).map((b) => row(b, 2)).join(''))).join('') : '')).join('');
const mHead = `<header class="mbar"><b>Saurabh Jain</b><div class="seg"><u class="on">Framework</u><u>Profile</u></div><span class="btn">☰</span></header><div class="search m">⌕ <em>Search…</em></div>`;
const aws = byId['cloud-devsecops/cloud-platforms/aws'];
const mobile = `<div class="phones"><div class="device phone">${mHead}<div class="list">${mList}</div></div>
 <div class="device phone">${mHead}<div class="dim"></div><div class="bottom"><div class="grab"></div>${panel(aws.id)}</div></div></div>`;

const swatches = checks.map(({ name, p, text, muted, accent, line }) => `<div class="pal" style="${vars(p)}"><h3>${name}</h3>
 <div class="sw">${Object.entries(p).map(([k, v]) => `<span style="background:${v}"><i>${k}<br>${v}</i></span>`).join('')}</div>
 <small>Worst-case contrast: text ${text.toFixed(1)}:1 · secondary ${muted.toFixed(1)}:1 · on accent ${accent.toFixed(1)}:1 · connectors ${line.toFixed(1)}:1</small></div>`).join('');

const css = `
*{box-sizing:border-box}body{margin:0;font:14px/1.5 system-ui,-apple-system,sans-serif;background:var(--canvas);color:var(--ink)}
.top{position:sticky;top:0;z-index:9;background:var(--surface);border-bottom:1px solid var(--border);padding:8px 24px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.top button{font:inherit;border:1px solid var(--border);background:var(--canvas);color:var(--ink);border-radius:20px;padding:4px 12px;cursor:pointer}
.wrap{max-width:1248px;margin:0 auto;padding:24px}h1,h2,h3{font-family:ui-serif,Georgia,serif;line-height:1.2}section{margin-bottom:56px}section>p{color:var(--muted);margin-top:-6px}
.frame{border:1px solid var(--border);border-radius:14px;overflow:hidden;background:var(--canvas);position:relative}
.bar,.mbar{display:flex;gap:12px;align-items:center;padding:10px 16px;background:var(--surface);border-bottom:1px solid var(--border)}
.bar b{display:block;font-family:ui-serif,Georgia,serif;font-size:16px}small{color:var(--muted);font-size:12px;display:block}
.search{flex:1;display:flex;gap:8px;align-items:center;border:1px solid var(--border);border-radius:10px;padding:6px 12px;background:var(--canvas);white-space:nowrap;overflow:hidden}.search.focus{border:2px solid var(--accent)}
.search em{color:var(--muted);font-style:normal;flex:1}.search span{margin-left:auto;font:11px ui-monospace,monospace;color:var(--muted);border:1px solid var(--border);border-radius:4px;padding:0 5px}.search i{font-style:normal;margin-left:-8px}
.seg{display:flex;border:1px solid var(--border);border-radius:20px;overflow:hidden}.seg u{text-decoration:none;padding:4px 12px}.seg u.on{background:var(--accent);color:var(--onaccent)}
.btn{border:1px solid var(--border);border-radius:8px;padding:5px 10px;white-space:nowrap}.btn.solid{background:var(--accent);color:var(--onaccent);border-color:var(--accent)}
.crumbs{padding:6px 16px;border-bottom:1px solid var(--border);color:var(--muted);font-size:12px}
.canvas{position:relative;background:radial-gradient(var(--border) 1px,transparent 1px) 0 0/20px 20px}svg{display:block;width:100%;height:auto;font:13px system-ui,sans-serif}
.edge{fill:none;stroke:var(--line);stroke-width:1.3}.edge.on{stroke:var(--accent);stroke-width:2.8}.node{stroke:var(--line);stroke-width:1}.node.external{stroke-dasharray:4 3}.node.on{stroke:var(--accent);stroke-width:2}.node.hit{stroke-width:3}
text.cat{font-weight:650}.toggle{fill:var(--surface);stroke:var(--line)}.sign{fill:var(--ink);text-anchor:middle;font-weight:700}
.tools{position:absolute;left:12px;bottom:12px;display:flex;gap:4px}.tools span{background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:4px 10px;font-size:12px}
.legend{position:absolute;right:12px;bottom:12px;display:flex;gap:12px;background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:4px 10px;font-size:12px}
.k{display:inline-block;width:18px;height:11px;margin-right:5px;border:1px solid var(--line);vertical-align:-1px}.k.cat{border-radius:8px;background:var(--p1)}.k.info{border-radius:3px}.k.ext{border-radius:3px;border-style:dashed}
.overview{position:absolute;left:16px;top:16px;display:flex;flex-direction:column;background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px 14px;font-size:12px}a{color:var(--accent);text-decoration:underline}
.split{display:grid;grid-template-columns:1fr 340px}.panel{position:relative;background:var(--surface);border-left:1px solid var(--border);padding:18px 20px}.panel h3{margin:2px 0 6px;font-size:22px}.panel h4{margin:14px 0 4px}.panel ul{margin:0;padding-left:18px;font-size:13px}
.close{position:absolute;right:14px;top:12px}.chip{background:var(--p1);border-radius:20px;padding:2px 10px;font-size:12px}.share{margin-top:18px;border-top:1px solid var(--border);padding-top:10px;color:var(--accent)}
.results{position:absolute;left:230px;top:8px;width:420px;background:var(--surface);border:1px solid var(--border);border-radius:12px;box-shadow:0 8px 28px #0002;padding:8px}.results div{padding:6px 10px;border-radius:8px}.results div.on{background:var(--p1)}.results b,.results span,.empty b,.empty span{display:block}.results span{font-size:12px;color:var(--muted)}mark{background:var(--p3);color:inherit}
.empty{position:absolute;right:16px;bottom:16px;background:var(--surface);border:1px dashed var(--line);border-radius:12px;padding:10px 14px}
.profile{display:grid;grid-template-columns:200px 1fr;gap:24px;padding:24px}.profile nav a{display:block;padding:3px 0}.profile main{max-width:760px}.profile article{border-left:3px solid var(--line);padding-left:14px;margin-bottom:18px}.profile h4{margin:0}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.grid.two{grid-template-columns:1fr 1fr}.grid div{background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:10px}.more{color:var(--muted)}
.clear{border:0;background:none;overflow:visible}.device{border:1px solid var(--border);border-radius:24px;overflow:hidden;background:var(--canvas);position:relative}.tablet{max-width:768px;margin:0 auto}.sheet{background:var(--surface);border-top:1px solid var(--border);padding:12px 18px}.sheet b,.sheet span{display:block}
.phones{display:flex;gap:32px;justify-content:center;flex-wrap:wrap}.phone{width:375px;height:760px}.mbar{justify-content:space-between}.search.m{margin:10px 12px}
.row{display:flex;gap:10px;align-items:center;min-height:38px;border-bottom:1px solid var(--border);padding-right:14px}.row b{font-weight:500;flex:1}.row.open{background:var(--p1)}
.dim{position:absolute;inset:0;background:#0005}.bottom{position:absolute;left:0;right:0;bottom:0;height:600px;overflow:auto;background:var(--surface);border-radius:20px 20px 0 0}.grab{width:40px;height:4px;background:var(--line);border-radius:2px;margin:8px auto}.bottom .panel{border:0}
.pals{display:grid;grid-template-columns:1fr 1fr;gap:16px}.pal{background:var(--canvas);color:var(--ink);border:1px solid var(--border);border-radius:12px;padding:14px}.pal h3{margin:0 0 8px}.sw{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}.sw span{height:52px;border-radius:6px;border:1px solid var(--border);position:relative;margin-bottom:28px}.sw i{position:absolute;top:54px;font:10px/1.3 ui-monospace,monospace;font-style:normal;color:var(--ink)}
@media(max-width:900px){.pals,.split,.profile,.grid,.grid.two{grid-template-columns:1fr}}
`;

const names = Object.keys(PALETTES);
writeFileSync(new URL('mockups.html', import.meta.url), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Framework redesign — mockups</title>
<style>:root{${vars(PALETTES[names[0]])}}${css}</style>
<div class="top"><b>Palette:</b>${names.map((n) => `<button data-v="${vars(PALETTES[n])}">${n}</button>`).join('')}</div>
<div class="wrap"><h1>Framework redesign — mockups</h1><p>Static design frames built from ${nodes.length} nodes of real site content. Nothing here is interactive except the palette buttons.</p>
${frame(6, 'Desktop: first visit', 'Level 1 is open on load. A small overview card gives recruiters the essentials without exploring.', desktop)}
${frame(9, 'Expanded branch', 'Opening a branch closes its siblings by default. The path from the root is drawn heavier, not just recoloured.', expanded)}
${frame(10, 'Selected node and detail panel', 'A skill shows evidence: every role, project, article and certificate whose own text names it.', detail)}
${frame(11, 'Search', 'Typing opens matching branches and outlines the hits.', search)}
${frame(12, 'Traditional profile view', 'Same data, document order. Only the first sections are drawn.', profile)}
${frame(7, 'Tablet (768px)', 'Same tree, taller touch rows, panel becomes a bottom sheet.', tablet, 'clear')}
${frame(8, 'Mobile (375px)', 'No canvas: an indented accordion, with details in a full-width sheet.', mobile, 'clear')}
<section><h2>13. Palettes</h2><div class="pals">${swatches}</div></section></div>
<script>document.querySelector('.top').addEventListener('click',e=>{if(e.target.dataset.v)document.documentElement.style.cssText=e.target.dataset.v})</script></html>`);
console.table(checks.map(({ name, text, muted, accent, line }) => ({ name, text: +text.toFixed(2), muted: +muted.toFixed(2), accent: +accent.toFixed(2), line: +line.toFixed(2) })));
console.log('search hits', found.map((n) => n.title));
