# Framework redesign: proposal (awaiting approval)

Branch `experiment/framework-redesign`, based on `origin/main` (`be9d31a`). Nothing outside this folder has changed.
Visual mockups (deliverables 6–13): open `mockups.html`.

**Sources and limits**
- Content comes from the source on `origin/main` and the résumé PDF in it. `model.mjs` reads the lists straight out of the components.
- The live site and osintframework.com are blocked by organisation policy, so neither was inspected. No screenshot was attached.
  What is said about OSINT Framework here is from general knowledge: a left-rooted collapsible tree with a search box and small letter markers on leaves.
  Attach the screenshot and the visual direction can be checked against it.

## 1. Existing website assessment

| Area | Today |
|---|---|
| Stack | React 18, TypeScript, Vite 7, Tailwind 3, react-router 7 (HashRouter), lucide icons |
| Build size | JS 244.5 kB (76.7 kB gzip), CSS 29.7 kB (5.6 kB gzip) |
| Deploy | GitHub Actions to GitHub Pages |
| Pages | Home (hero, about, certifications, skills, experience/education/projects tabs), Blog, Contact |
| Content | 5 roles, 2 degrees, 4 projects, 6 certifications, 1 recognition badge, 27 rated skills, 17 articles, 6 profile links |
| Functions to keep | Dark mode, résumé download, contact form (FormSubmit with honeypot), blog category filter, featured post, skip link, reduced motion |

**Weak points the redesign should fix**
- Content is hardcoded inside components, and profile links are repeated in Contact and Footer.
- Projects and education sit behind tabs, so they are easy to miss and cannot be linked to.
- Hash URLs give search engines one page.
- Badge, article and platform images load from third-party hosts.

**Site and résumé disagree** (worth fixing whichever design wins)
- The résumé lists GCP, GitHub Actions, Trivy, TruffleHog, LLM testing and third-party risk; the Skills section does not.
- "Git-Recon" on the site, "GitRecon" in the résumé.

**Content the brief asks for that does not exist yet**
Project problem statements, architecture, outcomes, screenshots and demos; talks; awards beyond the Silver Medal;
a stated philosophy or career objective. These are left out, not filled in.

## 2. Redesign strategy

1. One content model; the framework view and the profile view are both drawn from it.
2. The tree is the home page. The profile view is one click away and is what crawlers and no-JavaScript visitors get.
3. **Evidence, not labels.** A skill opens every role, project, article and certificate that names it. This is what makes the tree worth exploring.
4. Calm by default: level 1 open, one branch at a time, a small recruiter overview card.

## 3. Information architecture

The brief's 12 branches become 10. Skill groups follow the résumé's own grouping, and each skill lives in one place.

```
Saurabh Jain, Security Engineer
├─ About                  Summary · Focus today · Community work · Education (2)
├─ Experience             ShyftLabs (5) · WebEngage (3) · Grab (3) · Zeta (3) · Safe Security (4)
├─ Offensive & AppSec     Testing (6) · Code & design (5) · App architecture (4)
├─ Cloud & DevSecOps      Cloud platforms (3) · Containers (2) · Pipeline (4)
├─ GRC & Compliance       Frameworks (2) · Programme (4)
├─ Languages & Systems    7 skills
├─ Projects               4 tools
├─ Credentials            Certifications (6) · Recognition (2)
├─ Writing                Articles by category (17, interview series grouped)
└─ Contact                Email/form · Résumé · LinkedIn · GitHub · Twitter · Medium · PentesterLab · TryHackMe
```

| Proposed in brief | Decision |
|---|---|
| Security Engineering, VAPT | Merged into Offensive & AppSec and Cloud & DevSecOps |
| Technical Skills | Dropped as a branch; it would repeat the practice branches. Languages stay |
| Achievements | Merged into Credentials |
| Research & Publications | Renamed Writing; only Medium articles exist |

131 nodes, depth 4 below the root.

## 4. Content-to-node mapping

| Source | Nodes |
|---|---|
| `Hero.tsx` tagline | Root description, About → Summary |
| `About.tsx` three paragraphs | Summary, Focus today, Community work |
| `About.tsx` stats, "Worked with" | Overview card and profile header |
| `Experience.tsx` roles | Experience → company → one node per bullet (text unchanged, short label added) |
| `Experience.tsx` education | About → Education |
| `Experience.tsx` projects | Projects (terminal lines become a "what it does" list) |
| `Certifications.tsx` | Credentials |
| `Skills.tsx` | Practice branches, levels kept |
| Résumé and role bullets | 10 extra skill nodes, with no rating |
| `Blog.tsx` | Writing |
| `Contact.tsx`, `Footer.tsx` | Contact |

Skills with nothing to show as evidence: Design Reviews, OAuth / SSO, GraphQL, JavaScript, Linux.
Add a real example, or accept a panel with only the rating.

## 5. Node taxonomy

| Type | Count | Shape cue (not colour alone) | Click |
|---|---|---|---|
| Category | 34 | Pill, bold, +/− toggle | Expands |
| Information | 72 | Rectangle with dot | Opens panel |
| External | 25 | Dashed border, ↗ | Opens in a new tab |

Hover or keyboard focus previews the description. Root is a solid filled pill.

## 14. Typography and design system

- Headings: `ui-serif, Georgia`. Body and nodes: system sans. IDs and shortcuts: `ui-monospace`. No font downloads.
- Sizes 12 / 13 / 14 / 16 / 22 / 30. Spacing on a 4 px grid.
- Nodes 30 px high on desktop (38 px row), 44 px targets on touch. Radius: pill for categories, 6 px for leaves.
- Connectors 1.3 px; active path 2.8 px. Dot grid 20 px. One soft shadow, for floating surfaces only.
- Palettes with HEX codes and contrast figures are at the end of `mockups.html`. **Recommended: A, Sage & Ivory**, with its dark variant.

## 15. Technology comparison

Sizes are approximate gzip figures from memory, **not measured**. Phase 0 measures the chosen one.

| Option | Tree layout | Collapse | Accessibility | Styling | Added size | Verdict |
|---|---|---|---|---|---|---|
| d3-hierarchy + React rendering | Tidy tree built in | Own state, simple | Full control, real DOM | Full | ~5 kB (~20 with d3-zoom) | **Recommended** |
| Custom SVG layout | Write it ourselves | Own | Full | Full | 0 | Good for mockups; variable sizes get fiddly |
| React Flow / XYFlow | Needs a layout library | Own | Node focus yes, tree semantics no | Good | ~60 kB | Built for editors |
| Cytoscape.js | Via extensions | Extension | Canvas, poor | Own style language | ~110 kB+ | For large networks |
| ECharts tree | Built in | Built in | Canvas or SVG, weak | Limited | ~150 kB+ | Hard to customise |
| D3 doing the DOM too | Built in | Manual | Manual | Full | ~30 kB | Fights React |

All work on GitHub Pages.

## 16. Data structure

```ts
type Node = {
  id: string;                  // "cloud-devsecops/cloud-platforms/aws", also the URL
  parentId: string | null;     // children are derived, never stored twice
  type: 'category' | 'info' | 'external';
  title: string;
  order: number;
  description?: string;
  body?: string[];             // detail bullets
  meta?: string[];             // company, dates, place, credential ID
  level?: 'expert' | 'proficient' | 'familiar' | null;
  tags: string[];
  links: { label: string; url: string }[];
  media?: string[];
  related: string[];           // both directions
};
```

Category colour and icon come from the level-1 ancestor. `content.json` is the generated example.
In the build, it becomes hand-edited files in `src/content/` (one per branch) with a check for missing parents,
duplicate ids and broken relations. Keyword matching only seeds `related`; after that the links are edited by hand,
so a wrong match cannot appear unnoticed.

## 17. Component architecture

```
App
├─ Header (brand, SearchBox, ViewSwitch, résumé, contact, theme)
├─ FrameworkView
│   ├─ Breadcrumbs
│   ├─ TreeCanvas (desktop/tablet): EdgeLayer (SVG), NodeLayer (role="tree"), Controls, Legend
│   ├─ TreeList (mobile)
│   └─ DetailPanel (side panel or bottom sheet)
└─ ProfileView (semantic sections, article filter, ContactForm)

hooks: useTreeState (open, selected, URL) · useLayout · usePanZoom · useSearch
```

## 18. Interaction and animation

| Action | Behaviour |
|---|---|
| Expand / collapse | 220 ms ease-out; children grow from the parent; the clicked node stays where it is on screen |
| Select | Path thickens, panel slides in 180 ms, canvas nudges only if the node would be covered |
| Pan / zoom | Drag, trackpad pinch, ctrl/⌘ + wheel; 60–150%. Plain wheel pans. Reset and Fit buttons |
| Keyboard | ↑↓ move, → open or enter, ← close or go to parent, Enter details, `/` search, Esc close |
| URL | `/#/n/<id>`; each selection adds a history entry, plain expand replaces it, so Back stays useful |
| Search | Prefix and substring over title, description, body, tags; 8 suggestions; Enter opens path and panel |
| Reduced motion | No transitions; positions change at once |

"Expand all" opens two levels. A full expand is about 100 rows and unreadable when fitted.

Old links `/#/blog` and `/#/contact` redirect to the Writing and Contact nodes.

## 19. Accessibility and performance

- Nodes are real buttons and links in a nested `tree` structure; SVG edges are hidden from screen readers.
- Breadcrumbs and result counts are announced. Focus returns to the node when the panel closes.
- Targets WCAG 2.2 AA: every drag action has a button, and touch targets meet size rules.
- Only open branches are in the DOM. Panel images load on open.
- Budget: initial JS at most 100 kB gzip (today 76.7), interaction under 100 ms on a mid-range phone.
- The profile view is prerendered into `index.html` at build time.

## 20. Implementation roadmap

| Phase | Output | Done when |
|---|---|---|
| 0 | Confirm plan and palette, measure library size | Approved |
| 1 | Content files, schema check, profile view | Every item in section 4 appears |
| 2 | Tree: layout, expand, select, panel, URLs | Keyboard and Back work |
| 3 | Search, pan/zoom, controls | Acceptance list passes |
| 4 | Tablet and mobile | No horizontal scroll at 320 px |
| 5 | Dark mode, prerender, audit | Budgets met |

All of it stays on this branch. Merging to `main` is a separate decision.

## 21. Testing and acceptance

- Unit: content schema, layout gives no overlapping boxes with every branch open, search ranking.
- Browser: deep link opens the right path; Back and Forward restore it; keyboard-only visit reaches the résumé and OSCP.
- axe reports no serious issues; a VoiceOver pass on the tree.
- Widths 320, 375, 768, 1280, 1920; light and dark; reduced motion.
- Content parity: every string in today's components is present in the new content files.
- A recruiter finds current role, OSCP and résumé within two clicks.

## 7, 9. Deferred or rejected enhancements

| Idea | Call |
|---|---|
| Skill ↔ project ↔ certificate links, shareable node links, print-friendly profile, recruiter overview | Include |
| Career timeline | Later, as part of the profile view |
| Minimap | No: 10 branches do not need it |
| Recently explored, category filters | No: search and breadcrumbs cover it |
| Theme switcher | Keep light/dark only; no palette picker on the live site |

## 22. Self-critique, risks and mitigation

| Risk | Why it matters | Mitigation |
|---|---|---|
| The tree hides content | A recruiter may leave before expanding anything | Overview card, Profile toggle, résumé in header. Watch this one closely |
| Wide tree | Four columns need about 900 px; with the panel open, less than 1280 px gets tight | Panel overlays under 1200 px; canvas recentres on the path |
| Thin leaves | Many skill panels hold one or two links; five hold none | Add real examples, or fold rating-only skills into their group |
| Labels are mine | The 18 short labels for role bullets are editorial wording | Review them |
| Self-ratings | "Expert" chips invite challenge, more so when shown one at a time | Consider showing evidence and dropping ratings |
| Disclosure | A node per bullet makes employer details (tooling cost work, merge protection, unreleased GRC platform) easier to pick out | All are public on the site today; check you still want each |
| Mobile is not a graph | The signature look is desktop-only | Accepted; an accordion is usable, a shrunken canvas is not |
| Custom tree accessibility | `role="tree"` with roving focus is easy to get wrong | Screen-reader testing in phase 2, profile view as fallback |
| Maintenance | More code than today's page | Content edits never touch rendering code |
| Mockups are static | Motion, zoom and crowding are untested | Prototype phase 2 early with everything open |

## Decisions for you

1. Approve the 10-branch structure?
2. Palette: A (recommended), B, C or D?
3. Keep the skill ratings?
