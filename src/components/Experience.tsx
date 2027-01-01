import { useState } from 'react';
import {
  Calendar,
  MapPin,
} from 'lucide-react';

const Experience = () => {
  const [activeTab, setActiveTab] = useState("experience");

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
            'Pentests across web apps, APIs, AI platforms and LLMs, plus secure code reviews.',
            'Drive remediation with Engineering and DevOps teams.',
          ],
        },
        {
          name: 'Cloud',
          points: [
            'Secure AWS, GCP, Kubernetes and containers.',
            'Keep SLA compliance, optimise scans and cut security tooling cost.',
          ],
        },
        {
          name: 'DevSecOps',
          points: [
            'Custom GitHub Actions with Trivy, TruffleHog, PR governance and self-merge protection on every pull request.',
            'Supply chain security: EOL dependency fixes, resource tagging and ownership.',
          ],
        },
        {
          name: 'Compliance',
          points: [
            'Lead SOC 2 and ISO 27001: policies, controls, audits, awareness and Trust Centres.',
            'Building an in-house GRC automation platform (coming soon).',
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
        { name: 'Offensive security', points: ['VAPT, red teaming and code review across platforms.'] },
        { name: 'Programme', points: ['Ran the internal bug bounty and managed external vendors.'] },
        { name: 'Compliance', points: ['Led ISO 27001 compliance and closed CAPA points.'] },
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
            'VAPT, source code review, SAST and threat modelling for mobile apps, web apps and APIs.',
            'Gave code-level fixes for the vulnerabilities found.',
          ],
        },
        {
          name: 'Bug bounty',
          points: [
            'Managed the programme and its tickets, saving 1000+ man hours.',
            'Delivered the annual report on vulnerabilities and closures to senior management.',
          ],
        },
        { name: 'Operations', points: ['Renewed certificates on time through the Mastercard Portal.'] },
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
            'Worked across teams on security requirements.',
            'Built workflows, Confluence pages and checklists for VAPT.',
          ],
        },
        { name: 'Compliance', points: ['Upheld ISO 27001 standards and ran third-party risk assessments.'] },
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
          points: ['VAPT, DAST, SAST and red teaming on mobile and web apps, APIs, networks and servers.'],
        },
        {
          name: 'Automation',
          points: ['Automated repetitive tasks and attack simulations with Python and Shell.'],
        },
        {
          name: 'Enablement',
          points: [
            'Improved the pentest checklist (Unified Control List) using MITRE ATT&CK.',
            'Built Trello dashboards to train new joiners.',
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

  return (
    <section id="experience" className="section section-alt">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="section-title mb-5">
            Experience
          </h2>

          {/* Toggle Buttons */}
          <div className="inline-flex space-x-1 sm:space-x-4 bg-gray-100 dark:bg-gray-800 p-1 rounded-full">
            <button
              onClick={() => setActiveTab("experience")}
              aria-pressed={activeTab === "experience"}
              className={`px-3 sm:px-5 py-2 text-sm font-medium rounded-full ${
                activeTab === "experience"
                  ? "bg-blue-600 text-white"
                  : "text-gray-700 dark:text-gray-300"
              }`}
            >
              Work Experience
            </button>
            <button
              onClick={() => setActiveTab("education")}
              aria-pressed={activeTab === "education"}
              className={`px-3 sm:px-5 py-2 text-sm font-medium rounded-full ${
                activeTab === "education"
                  ? "bg-blue-600 text-white"
                  : "text-gray-700 dark:text-gray-300"
              }`}
            >
              Education
            </button>
          </div>

        </div>

        {activeTab === "education" ? (
          /* Education — side-by-side cards */
          <div className="grid md:grid-cols-2 gap-8">
            {education.map((edu, index) => (
              <div
                key={index}
                className="card overflow-hidden flex flex-col"
              >
                {/* Coloured header band */}
                <div className="px-6 pt-5">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">{edu.title}</h3>
                  <p className="text-blue-700 dark:text-blue-400 text-sm font-medium">{edu.company}</p>
                </div>

                <div className="px-6 py-5 flex flex-col flex-1">
                  {/* Meta row */}
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {edu.duration}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {edu.location}
                    </div>
                  </div>

                  {/* Grade badge */}
                  <span className="tag self-start mb-4">
                    {edu.grade}
                  </span>

                  {/* Description */}
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-5">
                    {edu.description}
                  </p>

                  {/* Highlights */}
                  <ul className="mt-auto space-y-2">
                    {edu.highlights.map((point, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 mt-1.5 flex-shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        ) : (
        /* Work Experience Timeline */
        <ol className="max-w-4xl ml-2 md:mx-auto border-l border-gray-200 dark:border-gray-700 space-y-8">
          {experiences.map((exp) => (
            <li key={exp.company} className="relative pl-6 md:pl-8">
              {/* Timeline dot, level with the job title */}
              <span className="absolute -left-[7px] top-7 h-3.5 w-3.5 rounded-full bg-blue-600 ring-4 ring-gray-50 dark:ring-gray-900" />

              <div className="card p-5 md:p-6">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {exp.title} <span className="text-blue-700 dark:text-blue-400">· {exp.company}</span>
                  </h3>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-400 md:justify-end">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {exp.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {exp.location}
                    </span>
                  </div>
                </div>

                <p className="mt-2 text-gray-800 dark:text-gray-100 font-medium">{exp.summary}</p>

                <dl className="mt-4 space-y-3">
                  {exp.groups.map((group) => (
                    <div key={group.name} className="sm:grid sm:grid-cols-[10rem_1fr] sm:gap-4">
                      <dt className="text-sm font-semibold text-gray-500 dark:text-gray-400 sm:pt-0.5">
                        {group.name}
                      </dt>
                      <dd>
                        <ul className="list-disc pl-5 space-y-1 text-gray-600 dark:text-gray-300 marker:text-blue-600">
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
              </div>
            </li>
          ))}
        </ol>
        )}
      </div>
    </section>
  );
};

export default Experience;
