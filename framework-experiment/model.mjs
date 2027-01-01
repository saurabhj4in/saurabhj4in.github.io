// Builds content.json from the site source on this branch (origin/main).
// Lists are read out of the components, not retyped. Run: node framework-experiment/model.mjs
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const root = new URL('..', import.meta.url);
const src = (p) => execFileSync('git', ['show', 'be9d31a:' + p], { encoding: 'utf8', cwd: root });

function list(file, name) {
  const code = src(file);
  const decl = new RegExp(`const ${name}\\b[^=]*=\\s*\\[`).exec(code);
  if (!decl) throw new Error(`${name} not found in ${file}`);
  const start = decl.index + decl[0].length - 1;
  let depth = 0, quote = '', i = start;
  for (; i < code.length; i++) {
    const c = code[i];
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue; }
    if (c === "'" || c === '"' || c === '`') quote = c;
    else if (c === '[') depth++;
    else if (c === ']' && --depth === 0) break;
  }
  const literal = code.slice(start, i + 1);
  const icons = [...new Set([...literal.matchAll(/icon:\s*([A-Z]\w*)/g)].map((m) => m[1]))];
  return new Function(...icons, `return ${literal}`)(...icons);
}

const experiences = list('src/components/Experience.tsx', 'experiences');
const education = list('src/components/Experience.tsx', 'education');
const projects = list('src/components/Experience.tsx', 'projects');
const certs = list('src/components/Certifications.tsx', 'certifications');
const skillCats = list('src/components/Skills.tsx', 'skillCategories');
const posts = list('src/pages/Blog.tsx', 'blogPosts');
const social = list('src/pages/Contact.tsx', 'socialLinks');
const platforms = list('src/pages/Contact.tsx', 'platformLinks');
const about = [...src('src/components/About.tsx').matchAll(/<p>\s*([\s\S]*?)\s*<\/p>/g)]
  .map((m) => m[1].replace(/\s+/g, ' ').trim());
const tagline = src('src/components/Hero.tsx').match(/leading-relaxed">\s*([\s\S]*?)\s*<\/p>/)[1].replace(/\s+/g, ' ').trim();

const nodes = [];
const order = {};
const slug = (s) => s.toLowerCase().replace(/c \/ c\+\+/, 'c-cpp').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function add(parentId, title, type, extra = {}) {
  let id = parentId ? `${parentId === 'me' ? '' : parentId + '/'}${slug(title)}` : 'me';
  if (nodes.some((n) => n.id === id)) throw new Error(`duplicate id ${id}`);
  order[parentId] = (order[parentId] ?? 0) + 1;
  nodes.push({ id, parentId, title, type, order: order[parentId], tags: [], links: [], related: [], ...extra });
  return id;
}
const me = add(null, 'Saurabh Jain', 'category', { subtitle: 'Security Engineer', description: tagline });

// About
const a = add(me, 'About', 'category');
add(a, 'Summary', 'info', { description: tagline, body: [about[0]] });
add(a, 'Focus today', 'info', { body: [about[1]] });
add(a, 'Community work', 'info', { body: [about[2]] });
const ed = add(a, 'Education', 'category');
for (const e of education) add(ed, e.title, 'info', {
  description: e.description, meta: [e.company, e.duration, e.location, e.grade], body: e.highlights });

// Experience: short labels for the bullets, bullet text untouched
const labels = {
  ShyftLabs: ['Pentesting & code review', 'Cloud security', 'CI/CD security', 'Supply chain security', 'SOC 2 & ISO 27001'],
  WebEngage: ['VAPT & red teaming', 'Bug bounty & vendors', 'ISO 27001 & CAPA'],
  Grab: ['VAPT & threat modelling', 'Bug bounty programme', 'Certificate management'],
  Zeta: ['Cross-team security', 'VAPT workflows', 'ISO 27001 & third-party risk'],
  'Safe Security': ['Testing & red teaming', 'Pentest control list', 'Automation', 'Training dashboards'],
};
const x = add(me, 'Experience', 'category');
for (const e of experiences) {
  const org = add(x, e.company, 'category', { meta: [e.title, e.duration, e.location] });
  if (labels[e.company]?.length !== e.responsibilities.length) throw new Error(`labels out of date for ${e.company}`);
  e.responsibilities.forEach((r, i) => add(org, labels[e.company][i], 'info', {
    body: [r], meta: [`${e.title}, ${e.company}`, e.duration, e.location] }));
}

// Skills, regrouped the way the résumé groups them
const level = Object.fromEntries(skillCats.flatMap((c) => c.skills.map((s) => [s.name, s.level])));
const used = new Set();
function skills(parent, title, names) {
  const g = add(parent, title, 'category');
  for (const n of names) { used.add(n); add(g, n, 'info', { level: level[n] ?? null, skill: true }); }
}
const off = add(me, 'Offensive & AppSec', 'category');
skills(off, 'Testing', ['VAPT', 'Red Teaming', 'Bug Bounty', 'OSINT', 'LLM & AI testing', 'Agentic AI Sec']);
skills(off, 'Code & design', ['Source Code Review', 'SAST', 'DAST', 'Threat Modelling', 'Design Reviews']);
skills(off, 'App architecture', ['REST / SOAP', 'OAuth / SSO', 'GraphQL', 'Microservices']);
const cloud = add(me, 'Cloud & DevSecOps', 'category');
skills(cloud, 'Cloud platforms', ['AWS', 'GCP', 'Azure']);
skills(cloud, 'Containers', ['Docker', 'Kubernetes']);
skills(cloud, 'Pipeline', ['CI/CD', 'GitHub Actions', 'Trivy', 'TruffleHog']);
const grc = add(me, 'GRC & Compliance', 'category');
skills(grc, 'Frameworks', ['SOC 2', 'ISO 27001']);
skills(grc, 'Programme', ['Third-party risk', 'Vendor management', 'Security awareness', 'GRC automation']);
skills(me, 'Languages & Systems', ['Python', 'Bash', 'Java', 'C / C++', 'JavaScript', 'Linux', 'Git']);
const lost = Object.keys(level).filter((n) => !used.has(n));
if (lost.length) throw new Error(`skills not placed: ${lost}`);

// Projects
const p = add(me, 'Projects', 'category');
for (const pr of projects) add(p, pr.title, 'info', {
  description: pr.description, tags: [pr.category, ...pr.tech],
  body: pr.terminal.lines.map((l) => l.replace(/^#\s*/, '')), links: [{ label: 'GitHub repository', url: pr.link }] });

// Credentials
const cr = add(me, 'Credentials', 'category');
const cg = add(cr, 'Certifications', 'category');
for (const c of certs) add(cg, c.name, 'info', {
  description: c.description, meta: [`ID ${c.id}`], media: [c.image], links: [{ label: 'Verify credential', url: c.url }] });
const rec = add(cr, 'Recognition', 'category');
const govtech = src('src/components/Certifications.tsx').match(/href="(https:\/\/www\.credly\.com\/badges\/528217a3[^"]+)"/)[1];
add(rec, 'GovTech disclosure badge', 'external', {
  description: 'Information Disclosure badge, GovTech Singapore bug bounty', links: [{ label: 'View badge', url: govtech }] });
add(rec, 'Silver Medalist, B.Sc', 'info', { description: education[1].highlights[0], related: ['about/education/' + slug(education[1].title)] });

// Writing
const w = add(me, 'Writing', 'category');
const article = (parent, post) => add(parent, post.title, 'external', {
  description: post.excerpt, meta: [post.date, post.readTime], tags: [post.category], media: [post.image],
  featured: !!post.featured, links: [{ label: 'Read on Medium', url: post.url }] });
const series = posts.filter((q) => q.title.startsWith('Security Engineer Interview'));
for (const cat of [...new Set(posts.map((q) => q.category))]) {
  const g = add(w, cat, 'category');
  const inCat = posts.filter((q) => q.category === cat);
  inCat.filter((q) => !series.includes(q)).forEach((q) => article(g, q));
  const s = inCat.filter((q) => series.includes(q));
  if (s.length) { const sg = add(g, 'Interview questions series', 'category'); s.forEach((q) => article(sg, q)); }
}

// Contact
const ct = add(me, 'Contact', 'category');
const email = src('src/pages/Contact.tsx').match(/mailto:([^"]+)/)[1];
add(ct, 'Email & message form', 'info', { description: email, links: [{ label: 'Email', url: `mailto:${email}` }] });
add(ct, 'Résumé (PDF)', 'external', { links: [{ label: 'Download résumé', url: '/Saurabh_Jain_Resume.pdf' }] });
for (const s of [...social, ...platforms]) add(ct, s.name, 'external', {
  description: s.description, links: [{ label: `Open ${s.name}`, url: s.url }] });

// Evidence: a skill links to every experience, project, article and certificate whose own text names it
const terms = {
  VAPT: /\bVAPT\b|pentest/i, 'Red Teaming': /red team/i, 'Bug Bounty': /bug bounty/i, OSINT: /\bOSINT\b|recon/i,
  'LLM & AI testing': /\bLLMs?\b|AI platforms/i, 'Agentic AI Sec': /agentic/i,
  'Source Code Review': /code review|\bSCR\b|source code/i, SAST: /\bSAST\b/, DAST: /\bDAST\b/,
  'Threat Modelling': /threat modell?ing/i, 'Design Reviews': /design review/i, 'REST / SOAP': /\bREST\b|\bSOAP\b|\bAPIs?\b/,
  'OAuth / SSO': /OAuth|\bSSO\b/i, GraphQL: /graphql/i, Microservices: /microservice/i,
  AWS: /\bAWS\b/, GCP: /\bGCP\b/, Azure: /\bAzure\b/, Docker: /docker|container/i, Kubernetes: /kubernetes/i,
  'CI/CD': /CI\/CD/, 'GitHub Actions': /GitHub Actions/, Trivy: /Trivy/, TruffleHog: /TruffleHog/,
  'SOC 2': /SOC 2/, 'ISO 27001': /ISO 27001/, 'Third-party risk': /third.party/i,
  'Vendor management': /vendor/i, 'Security awareness': /awareness|training/i, 'GRC automation': /GRC/,
  Python: /python/i, Bash: /\bbash\b|shell script/i, Java: /\bJava\b/, 'C / C++': /C\+\+/, JavaScript: /JavaScript/,
  Linux: /linux/i, Git: /\bGit\b|GitHub/,
};
const evidence = nodes.filter((n) => /^(experience|projects|writing|credentials\/certifications|about\/education|about\/focus-today)(\/|$)/.test(n.id) && n.type !== 'category');
for (const s of nodes.filter((n) => n.skill)) {
  const re = terms[s.title];
  if (!re) throw new Error(`no search term for ${s.title}`);
  for (const n of evidence) {
    if (re.test([n.title, n.description, ...(n.body ?? []), ...n.tags].join(' '))) {
      s.related.push(n.id); n.related.push(s.id);
    }
  }
}

writeFileSync(new URL('content.json', import.meta.url), JSON.stringify(nodes, null, 1) + '\n');
const count = (f) => nodes.filter(f).length;
console.log({
  nodes: nodes.length, category: count((n) => n.type === 'category'), info: count((n) => n.type === 'info'),
  external: count((n) => n.type === 'external'), roles: experiences.length, projects: projects.length,
  certs: certs.length, articles: posts.length, siteSkills: Object.keys(level).length,
  maxDepth: Math.max(...nodes.map((n) => (n.id === 'me' ? 0 : n.id.split('/').length))),
  skillsWithoutEvidence: nodes.filter((n) => n.skill && !n.related.length).map((n) => n.title),
});
