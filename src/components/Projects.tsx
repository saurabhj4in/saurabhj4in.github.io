import { ExternalLink, Package, Github, GitBranch, MailCheck } from 'lucide-react';

const Projects = () => {
  const projects = [
    {
      title: 'DockProber',
      link: 'https://github.com/saurabhj4in/DockProber',
      icon: Package,
      category: 'Container Security',
      tech: ['Python', 'Dockerfile', 'GitHub CLI'],
      description: 'Static security scanner for Dockerfiles: pulls every Dockerfile across your GitHub organisations and runs 54 checks in 10 attack categories.',
      terminal: {
        cmd: 'python3 dockprober.py',
        lines: [
          '# finds your GitHub organisations',
          '# pulls every Dockerfile',
          '# 54 checks, 10 attack categories',
          '# Excel export',
        ],
      },
    },
    {
      title: 'Git-Recon',
      link: 'https://github.com/saurabhj4in/Git-Recon',
      icon: Github,
      category: 'Recon',
      tech: ['Python', 'GitHub CLI'],
      description: 'Enumerates organisation members, maps repositories, detects stale branches and runs a security audit, with terminal, Excel and JSON output.',
      terminal: {
        cmd: 'python gitrecon.py',
        lines: [
          '# enumerates members',
          '# maps repositories',
          '# detects stale branches',
          '# Excel and JSON export',
        ],
      },
    },
    {
      title: 'commit-analyser',
      link: 'https://github.com/saurabhj4in/commit-analyser',
      icon: GitBranch,
      category: 'Repository Hygiene',
      tech: ['Python', 'GitHub CLI'],
      description: 'Finds stale and archived repositories across your GitHub organisations by last commit date, and exports the results to Excel.',
      terminal: {
        cmd: 'python commit_analyser.py',
        lines: [
          '# fetches latest commit per repository',
          '# flags repos inactive over 180 days',
          '# identifies archived repos',
          '# Excel export',
        ],
      },
    },
    {
      title: 'email-auth-auditor',
      link: 'https://github.com/saurabhj4in/email-auth-auditor',
      icon: MailCheck,
      category: 'Email Security',
      tech: ['Python', 'DNS'],
      description: 'Audits SPF, DKIM and DMARC for a domain, with a risk score, prioritised recommendations and JSON or Markdown output.',
      terminal: {
        cmd: 'python3 email-auth-auditor.py -d example.com',
        lines: [
          '# grades the SPF policy',
          '# flags weak DMARC policies',
          '# tries common DKIM selectors',
          '# risk score and recommendations',
        ],
      },
    },
  ];

  return (
    <section id="projects" className="section section-alt">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="section-title">Projects</h2>
        </div>
          <div className="grid md:grid-cols-2 gap-8">
            {projects.map((project, index) => {
              const Icon = project.icon;
              const lineColor = (line: string) =>
                line.startsWith('[✓]')
                  ? 'text-green-400'
                  : line.startsWith('[!]')
                  ? 'text-amber-400'
                  : 'text-gray-400';
              return (
                <a
                  key={index}
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card card-link group flex flex-col p-6 overflow-hidden"
                >
                  {/* Terminal preview */}
                  <div className="-mx-6 -mt-6 mb-5 bg-[#0d1117]">
                    <div className="flex items-center gap-1.5 px-3 py-2 border-b border-gray-800">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]"></span>
                      <span className="ml-2 font-mono text-[11px] text-gray-400">
                        {project.title.toLowerCase()} — bash
                      </span>
                    </div>
                    <div className="px-3.5 py-3 font-mono text-xs leading-relaxed text-gray-300">
                      <div>
                        <span className="text-green-400">$</span> {project.terminal.cmd}
                      </div>
                      {project.terminal.lines.map((line, i) => (
                        <div key={i} className={lineColor(line)}>
                          {line}
                        </div>
                      ))}
                      <div>
                        <span className="text-green-400">$</span>
                        <span className="inline-block w-1.5 h-3.5 ml-1 align-middle bg-gray-500 animate-pulse"></span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex-shrink-0">
                        <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                        {project.title}
                      </h3>
                    </div>
                    <span
                      className="tag !text-xs whitespace-nowrap flex-shrink-0"
                    >
                      {project.category}
                    </span>
                  </div>

                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-5 flex-1">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-5">
                    {project.tech.map((t) => (
                      <span
                        key={t}
                        className="tag !text-xs"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center text-sm font-medium text-blue-600 dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors duration-200">
                      <Github className="h-4 w-4 mr-2" />
                      View on GitHub
                      <ExternalLink className="h-3.5 w-3.5 ml-1.5 group-hover:translate-x-0.5 transition-transform duration-200" />
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        
      </div>
    </section>
  );
};

export default Projects;
