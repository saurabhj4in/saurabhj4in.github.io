import { Shield, Code, Globe, Cloud } from 'lucide-react';

type Level = 'expert' | 'proficient' | 'familiar';

interface Skill {
  name: string;
  level: Level;
}

const levelConfig: Record<Level, { label: string; dot: string }> = {
  expert:     { label: 'Expert',     dot: 'bg-blue-600 dark:bg-blue-400' },
  proficient: { label: 'Proficient', dot: 'border border-blue-600 dark:border-blue-400' },
  familiar:   { label: 'Familiar',   dot: 'bg-gray-300 dark:bg-gray-500' },
};

const Skills = () => {
  const skillCategories: { icon: React.ElementType; title: string; skills: Skill[] }[] = [
    {
      icon: Shield,
      title: 'InfoSec',
      skills: [
        { name: 'VAPT',              level: 'expert' },
        { name: 'Red Teaming',       level: 'expert' },
        { name: 'Source Code Review',level: 'expert' },
        { name: 'Bug Bounty',        level: 'expert' },
        { name: 'SAST',              level: 'proficient' },
        { name: 'DAST',              level: 'proficient' },
        { name: 'OSINT',             level: 'proficient' },
        { name: 'Threat Modelling',  level: 'proficient' },
        { name: 'LLM Testing',       level: 'proficient' },
      ],
    },
    {
      icon: Code,
      title: 'Languages',
      skills: [
        { name: 'Python',       level: 'expert' },
        { name: 'Bash',         level: 'expert' },
        { name: 'Java',         level: 'proficient' },
        { name: 'C / C++',      level: 'proficient' },
        { name: 'JavaScript',   level: 'familiar' },
      ],
    },
    {
      icon: Globe,
      title: 'Technologies',
      skills: [
        { name: 'REST / SOAP',      level: 'expert' },
        { name: 'OAuth / SSO',      level: 'expert' },
        { name: 'GraphQL',          level: 'proficient' },
        { name: 'Microservices',    level: 'proficient' },
        { name: 'Design Reviews',   level: 'proficient' },
        { name: 'ISO 27001',        level: 'proficient' },
        { name: 'Agentic AI Sec',   level: 'familiar' },
      ],
    },
    {
      icon: Cloud,
      title: 'DevOps & Cloud',
      skills: [
        { name: 'AWS',        level: 'proficient' },
        { name: 'GCP',        level: 'proficient' },
        { name: 'Linux',      level: 'expert' },
        { name: 'Docker',     level: 'proficient' },
        { name: 'Git',        level: 'expert' },
        { name: 'CI/CD',      level: 'proficient' },
        { name: 'Kubernetes', level: 'familiar' },
        { name: 'Azure',      level: 'familiar' },
      ],
    },
  ];

  return (
    <section id="skills" className="section">
      <div className="max-w-[96rem] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="text-center mb-10">
          <h2 className="section-title mb-3">
            Skills & Technologies
          </h2>

          {/* Legend */}
          <div className="inline-flex items-center gap-5 text-sm text-gray-500 dark:text-gray-400">
            {(Object.entries(levelConfig) as [Level, typeof levelConfig[Level]][]).map(([key, cfg]) => (
              <span key={key} className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`}></span>
                {cfg.label}
              </span>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {skillCategories.map((category, index) => (
            <div
              key={index}
              className="card p-5"
            >
              <div className="flex items-center gap-2 mb-4">
                <category.icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {category.title}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {category.skills.map((skill, i) => {
                  const cfg = levelConfig[skill.level];
                  return (
                    <span
                      key={i}
                      className="tag"
                    >
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${cfg.dot}`}></span>
                      {skill.name}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
