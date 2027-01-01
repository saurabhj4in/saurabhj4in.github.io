import { ExternalLink, GitBranch, Github, MailCheck, Package } from 'lucide-react';

const projects = [
  {
    title: 'DockProber',
    icon: Package,
    command: 'python3 dockprober.py',
    description: 'Static Dockerfile scanner for your GitHub organisations: 54 checks in 10 categories.',
    tags: ['Python', 'GitHub CLI'],
    url: 'https://github.com/saurabhj4in/DockProber',
  },
  {
    title: 'Git-Recon',
    icon: Github,
    command: 'python gitrecon.py',
    description: 'Maps organisation members and repositories, finds stale branches and audits security.',
    tags: ['Python', 'GitHub CLI'],
    url: 'https://github.com/saurabhj4in/Git-Recon',
  },
  {
    title: 'commit-analyser',
    icon: GitBranch,
    command: 'python commit_analyser.py',
    description: 'Finds stale and archived repositories by their latest commit, with Excel export.',
    tags: ['Python', 'Excel'],
    url: 'https://github.com/saurabhj4in/commit-analyser',
  },
  {
    title: 'email-auth-auditor',
    icon: MailCheck,
    command: 'python3 email-auth-auditor.py',
    description: 'Grades SPF, DKIM and DMARC, with a risk score and recommendations.',
    tags: ['Python', 'DNS'],
    url: 'https://github.com/saurabhj4in/email-auth-auditor',
  },
];

const Projects = () => (
  <div className="flex flex-col">
    <h2 className="section-title mb-6 text-center lg:text-left">Projects</h2>

    <div className="grid sm:grid-cols-2 gap-4 flex-1">
      {projects.map((project) => (
        <a
          key={project.title}
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          className="card card-link flex flex-col p-4 min-w-0"
        >
          <span className="flex items-center gap-2">
            <project.icon className="h-5 w-5 flex-shrink-0 text-blue-600 dark:text-blue-400" />
            <h3 className="font-semibold text-gray-900 dark:text-white truncate">{project.title}</h3>
            <ExternalLink className="h-4 w-4 ml-auto flex-shrink-0 text-gray-500 dark:text-gray-400" aria-hidden="true" />
          </span>
          <code className="mt-3 block truncate rounded-md bg-[#0d1117] px-2.5 py-1.5 font-mono text-xs text-gray-300">
            <span className="text-green-400">$</span> {project.command}
          </code>
          <span className="mt-3 block flex-1 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
            {project.description}
          </span>
          <span className="mt-3 flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <span key={tag} className="tag !text-xs">
                {tag}
              </span>
            ))}
          </span>
        </a>
      ))}
    </div>
  </div>
);

export default Projects;
