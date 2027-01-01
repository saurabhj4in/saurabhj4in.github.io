import { copyFileSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { render } from '../dist-ssr/prerender.js';

const page = new URL('../dist/index.html', import.meta.url);
const html = readFileSync(page, 'utf8');
const empty = '<div id="root"></div>';
if (!html.includes(empty)) throw new Error('root element not found in dist/index.html');
// Without JavaScript the app's routes do nothing, so section links become plain anchors.
const body = render()
  .replace(/href="\/profile\/([^"]+)"/g, 'href="#sec-$1"')
  .replace(/href="\/n\/([^"]+)"/g, 'href="#/n/$1"')
  .replace(/href="\/"/g, 'href="#/"');
// The function form keeps any "$" in the content literal.
writeFileSync(page, html.replace(empty, () => `<div id="root"><div class="prerender">${body}</div></div>`));
copyFileSync(page, new URL('../dist/404.html', import.meta.url));
rmSync(new URL('../dist-ssr', import.meta.url), { recursive: true });
