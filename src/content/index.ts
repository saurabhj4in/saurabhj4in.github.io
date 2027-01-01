// Edit the JSON files beside this one. Order in a file is display order; site.json lists the branch order.
// A new file needs importing here. Fields are described on FNode in ../framework/graph.ts.
import { buildGraph, type FNode } from '../framework/graph';
import site from './site.json';
import root from './root.json';
import about from './about.json';
import experience from './experience.json';
import skills from './skills.json';
import projects from './projects.json';
import writing from './writing.json';
import credentials from './credentials.json';
import contact from './contact.json';

const files = [about, experience, skills, projects, writing, credentials, contact] as unknown as FNode[][];
const ordered = site.branches.flatMap((id) => files.find((f) => f[0].id === id) ?? []);

export const graph = buildGraph([...(root as unknown as FNode[]), ...ordered]);
export { site };
