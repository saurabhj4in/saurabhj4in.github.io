import { useState } from 'react';
import { Calendar, MapPin } from 'lucide-react';

const experiences = [
  {
    title: 'Security Engineer',
    company: 'ShyftLabs',
    duration: 'March 2025 - Present',
    location: 'Noida, India',
    summary: 'Offensive testing, cloud and CI/CD security, and enterprise-wide compliance.',
    groups: [
      {
        name: 'Offensive security',
        points: [
          'Conducting pentests across web applications, APIs, AI platforms and LLMs, performing secure code reviews and driving remediation with Engineering and DevOps teams.',
        ],
      },
      {
        name: 'Cloud',
        points: [
          'Managing cloud security across AWS, GCP, Kubernetes and containers, ensuring SLA compliance, scan optimisation and security tooling cost reduction.',
        ],
      },
      {
        name: 'DevSecOps',
        points: [
          'Strengthening CI/CD security through custom GitHub Actions workflows, integrating Trivy, TruffleHog, PR governance and self-merge protection for every pull request.',
          'Driving DevSecOps and software supply chain security through EOL dependency remediation, resource tagging and ownership governance.',
        ],
      },
      {
        name: 'Compliance',
        points: [
          'Leading enterprise-wide SOC 2 and ISO 27001 compliance, overseeing policies, controls, audits, security awareness and Trust Centres, while building an in-house GRC automation platform (coming soon).',
        ],
      },
    ],
    tags: ['AWS', 'GCP', 'Kubernetes', 'GitHub Actions', 'Trivy', 'TruffleHog'],
  },
  {
    title: 'Security Engineer',
    company: 'WebEngage',
    duration: 'April 2024 - March 2025',
    location: 'Gurugram, India',
    summary: 'Testing, bug bounty and ISO 27001 ownership.',
    groups: [
      {
        name: 'Offensive security',
        points: [
          'Conducted VAPT, Red Teaming, and Code Review for various platforms.',
        ],
      },
      {
        name: 'Programme',
        points: [
          'Handled internal bug bounty and external vendor management.',
        ],
      },
      {
        name: 'Compliance',
        points: [
          'Led ISO 27001 compliance and CAPA point resolutions.',
        ],
      },
    ],
    tags: ['ISO 27001'],
  },
  {
    title: 'Security Engineer',
    company: 'Grab',
    duration: 'Feb 2022 - April 2024',
    location: 'Bangalore, India',
    summary: 'Application security across product teams, and the bug bounty programme.',
    groups: [
      {
        name: 'Application security',
        points: [
          'Partnered with multiple tech-families for VAPT, SCR, SAST, Threat Modelling for Mobile and Web Applications, APIs, providing code level remedies to mitigate the identified vulnerabilities.',
        ],
      },
      {
        name: 'Bug bounty',
        points: [
          'Managed Bug Bounty Program and performed ticket handling, saving 1000+ man hours with delivering Annual Report to higher management for identified vulnerabilities & their closures.',
        ],
      },
      {
        name: 'Operations',
        points: [
          'Handling Certificate Management via Mastercard Portal for timely renewal of certificates.',
        ],
      },
    ],
    tags: ['SAST', 'Threat Modelling', 'Mastercard Portal'],
  },
  {
    title: 'Information Security Engineer',
    company: 'Zeta',
    duration: 'June 2021 - Feb 2022',
    location: 'Bangalore, India',
    summary: 'Streamlined VAPT processes and supported compliance.',
    groups: [
      {
        name: 'Process',
        points: [
          'Cross Functional Team engagement to address security requirements.',
          'Developed workflows, articulated confluence pages, enhanced checklists to streamline VAPT processes.',
        ],
      },
      {
        name: 'Compliance',
        points: [
          'Collaborated with the compliance team to uphold ISO 27001 standards and conducted third-party risk assessments.',
        ],
      },
    ],
    tags: ['Confluence', 'ISO 27001'],
  },
  {
    title: 'Security Analyst',
    company: 'Safe Security',
    duration: 'Jan 2019 - June 2021',
    location: 'Delhi, India',
    summary: 'Hands-on testing, red teaming and automation.',
    groups: [
      {
        name: 'Offensive security',
        points: [
          'Conducted VAPT, DAST, SAST and Red Teaming activities testing on Mobile & Web Apps, APIs, Networks, and Servers',
        ],
      },
      {
        name: 'Automation',
        points: [
          'Automated redundant tasks and simulating attack scenarios using Python & Shell scripting.',
        ],
      },
      {
        name: 'Enablement',
        points: [
          'Enhanced the Unified Control List (Pentest Checklist) by integrating & updating pentest controls, leveraging the MITRE ATT&CK framework.',
          'Designed Trello Dashboards for technical training for new joinees.',
        ],
      },
    ],
    tags: ['Python', 'Shell', 'MITRE ATT&CK', 'Trello'],
  },
];

const education = [
  {
    title: 'M.Sc Informatics',
    company: 'Institute of Informatics & Communication, University of Delhi',
    duration: '2017 – 2019',
    location: 'Delhi, India',
    grade: '7.8 CGPA · Distinction',
    description: 'Focused on algorithms, computer networks, database systems, and software engineering. Built the programming foundation in C, C++, and Java that directly underpins my scripting and tool-building work in security today.',
    highlights: [
      'Graduated with Distinction',
      'Core coursework: Networks, OS, DBMS, Software Engineering',
      'Developed early automation scripts and tooling projects',
    ],
  },
  {
    title: 'B.Sc (Hons) Electronics',
    company: 'Sri Venkateswara College, University of Delhi',
    duration: '2014 – 2017',
    location: 'Delhi, India',
    grade: '87.97% · Distinction',
    description: 'Electronics grounded me in how systems fail at the hardware and signal level — a mental model that sharpens how I think about low-level vulnerabilities, firmware attack surfaces, and embedded system risks.',
    highlights: [
      'Silver Medalist — 2nd rank across the department',
      'Graduated with Distinction · 87.97%',
      'Foundation in circuits, signals, and embedded systems',
    ],
  },
];

type Role = (typeof experiences)[number];

const Meta = ({ duration, location }: { duration: string; location: string }) => (
  <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
    <span className="flex items-center gap-1">
      <Calendar className="h-4 w-4" />
      {duration}
    </span>
    <span className="flex items-center gap-1">
      <MapPin className="h-4 w-4" />
      {location}
    </span>
  </p>
);

const RoleDetails = ({ exp }: { exp: Role }) => (
  <>
    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        {exp.title} <span className="text-blue-700 dark:text-blue-400">· {exp.company}</span>
      </h3>
      <Meta duration={exp.duration} location={exp.location} />
    </div>

    <p className="mt-2 font-medium text-gray-800 dark:text-gray-100">{exp.summary}</p>

    <dl className="mt-3 grid md:grid-cols-2 gap-x-8 gap-y-3 content-start flex-1">
      {exp.groups.map((group) => (
        <div key={group.name}>
          <dt className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            {group.name}
          </dt>
          <dd className="mt-1">
            <ul className="list-disc pl-5 space-y-1 text-sm leading-relaxed text-gray-600 dark:text-gray-300 marker:text-blue-600">
              {group.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>

    <ul className="mt-4 flex flex-wrap gap-2" aria-label={`Tools and standards at ${exp.company}`}>
      {exp.tags.map((tag) => (
        <li key={tag} className="tag !text-xs">
          {tag}
        </li>
      ))}
    </ul>
  </>
);

const EducationCards = () => (
  <div className="grid md:grid-cols-2 gap-4">
    {education.map((edu) => (
      <div key={edu.title} className="card p-5">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          {edu.title} <span className="text-blue-700 dark:text-blue-400">· {edu.grade}</span>
        </h3>
        <p className="mt-1 text-sm font-medium text-gray-800 dark:text-gray-100">{edu.company}</p>
        <div className="mt-1">
          <Meta duration={edu.duration} location={edu.location} />
        </div>
        <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{edu.description}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {edu.highlights.map((point) => (
            <li key={point} className="tag !text-xs">
              {point}
            </li>
          ))}
        </ul>
      </div>
    ))}
  </div>
);

// Company list on the left, selected role on the right
const PanelLayout = () => {
  const [selected, setSelected] = useState(0);

  return (
    <div className="grid lg:grid-cols-[1fr_3fr] gap-4">
      <div className="flex flex-col gap-2">
        {experiences.map((exp, index) => (
          <button
            key={exp.company}
            type="button"
            onClick={() => setSelected(index)}
            aria-pressed={selected === index}
            className={`card card-link flex-1 px-4 py-3 text-left ${
              selected === index ? '!border-blue-600 dark:!border-blue-400' : ''
            }`}
          >
            <span className="block font-semibold text-gray-900 dark:text-white">{exp.company}</span>
            <span className="block text-sm text-gray-500 dark:text-gray-400">{exp.duration}</span>
          </button>
        ))}
      </div>
      <article className="card p-6 flex flex-col min-h-[28rem]">
        <RoleDetails exp={experiences[selected]} />
      </article>
    </div>
  );
};

const Experience = () => (
  <section id="experience" className="section section-alt">
    <div className="max-w-[96rem] mx-auto px-4 sm:px-6 lg:px-10">
      <h2 className="section-title mb-6">Experience</h2>
      <PanelLayout />
      <h2 className="section-title mt-10 mb-6">Education</h2>
      <EducationCards />
    </div>
  </section>
);

export default Experience;
