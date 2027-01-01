// Edit the JSON files beside this one. Order in a file is display order; site.json lists the branch order.
// A new branch needs its file imported here.
import { buildGraph, type FNode } from '../framework/graph';
import site from './site.json';
import root from './root.json';
import about from './about.json';
import experience from './experience.json';
import offensive from './offensive-appsec.json';
import cloud from './cloud-devsecops.json';
import grc from './grc-compliance.json';
import languages from './languages-systems.json';
import projects from './projects.json';
import credentials from './credentials.json';
import writing from './writing.json';
import contact from './contact.json';

const files = [about, experience, offensive, cloud, grc, languages, projects, credentials, writing, contact] as unknown as FNode[][];
const ordered = site.branches.flatMap((id) => files.find((f) => f[0].id === id) ?? []);

export const graph = buildGraph([...(root as unknown as FNode[]), ...ordered]);
export { site };
