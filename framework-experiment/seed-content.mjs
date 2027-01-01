// One-time: splits content.json into the hand-edited files under src/content.
// After this, edit src/content directly; re-running overwrites those edits.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const nodes = JSON.parse(readFileSync(new URL('content.json', import.meta.url)));
const out = new URL('../src/content/', import.meta.url);
mkdirSync(out, { recursive: true });
const save = (name, data) => writeFileSync(new URL(name, out), JSON.stringify(data, null, 2) + '\n');

// Relations are stored once (on the skill, or the achievement); the app derives the reverse.
const clean = ({ order, related, skill, tags, links, ...n }) => ({
  ...n,
  ...(tags.length && { tags }),
  ...(links.length && { links }),
  ...((skill || n.title.startsWith('Silver')) && related.length && { related }),
});
const branch = (id) => nodes.filter((n) => n.id === id || n.id.startsWith(id + '/')).map(clean);
save('root.json', [clean(nodes[0])]);
for (const n of nodes.filter((n) => n.parentId === 'me')) save(`${n.id}.json`, branch(n.id));

const about = execFileSync('git', ['show', 'be9d31a:src/components/About.tsx'], { encoding: 'utf8' });
save('site.json', {
  name: 'Saurabh Jain',
  role: 'Security Engineer',
  headline: 'Security Engineer · Penetration Tester · Red Teamer · Cloud Security',
  avatar: 'https://avatars.githubusercontent.com/u/32647371?v=4',
  resume: '/Saurabh_Jain_Resume.pdf',
  email: 'saurabhj4in@gmail.com',
  branches: nodes.filter((n) => n.parentId === 'me').map((n) => n.id),
  overview: ['7+ years · OSCP · 6 certifications', 'Now: Security Engineer, ShyftLabs'],
  stats: [
    { value: '7+', label: 'Years of Experience' },
    { value: '1000+', label: 'Man-hours Saved at Grab' },
    { value: '6', label: 'Certifications' },
    { value: '17', label: 'Security Articles' },
  ],
  workedWith: JSON.parse(about.match(/\{(\['Grab'[^\]]*\])/)[1].replace(/'/g, '"')),
  blogIntro: 'Insights, tutorials, and thoughts on cybersecurity, penetration testing, and secure development practices.',
  contactIntro: "I'm always interested in new opportunities and exciting projects. Whether you want to discuss a potential collaboration or just want to say hello, feel free to reach out!",
});
console.log('seeded');
