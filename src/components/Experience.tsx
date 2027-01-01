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
      responsibilities: [
        'Conducting pentests across web applications, APIs, AI platforms and LLMs, performing secure code reviews and driving remediation with Engineering and DevOps teams.',
        'Managing cloud security across AWS, GCP, Kubernetes and containers, ensuring SLA compliance, scan optimisation and security tooling cost reduction.',
        'Strengthening CI/CD security through custom GitHub Actions workflows, integrating Trivy, TruffleHog, PR governance and self-merge protection for every pull request.',
        'Driving DevSecOps and software supply chain security through EOL dependency remediation, resource tagging and ownership governance.',
        'Leading enterprise-wide SOC 2 and ISO 27001 compliance, overseeing policies, controls, audits, security awareness and Trust Centres, while building an in-house GRC automation platform (coming soon).'
      ]
    },
    {
      title: 'Security Engineer',
      company: 'WebEngage',
      duration: 'April 2024 - March 2025',
      location: 'Gurugram, India',
      responsibilities: [
        'Conducted VAPT, Red Teaming, and Code Review for various platforms.',
        'Handled internal bug bounty and external vendor management.',
        'Led ISO 27001 compliance and CAPA point resolutions.'
      ]
    },
    {
      title: 'Security Engineer',
      company: 'Grab',
      duration: 'Feb 2022 - April 2024',
      location: 'Bangalore, India',
      responsibilities: [
        'Partnered with multiple tech-families for VAPT, SCR, SAST, Threat Modelling for Mobile and Web Applications, APIs, providing code level remedies to mitigate the identified vulnerabilities.',
        'Managed Bug Bounty Program and performed ticket handling, saving 1000+ man hours with delivering Annual Report to higher management for identified vulnerabilities & their closures.',
        'Handling Certificate Management via Mastercard Portal for timely renewal of certificates.',
      ]
    },
    {
      title: 'Information Security Engineer',
      company: 'Zeta',
      duration: 'June 2021 - Feb 2022',
      location: 'Bangalore, India',
      responsibilities: [
        'Cross Functional Team engagement to address security requirements.',
        'Developed workflows, articulated confluence pages, enhanced checklists to streamline VAPT processes.',
        'Collaborated with the compliance team to uphold ISO 27001 standards and conducted third-party risk assessments.'
      ]
    },
    {
      title: 'Security Analyst',
      company: 'Safe Security',
      duration: 'Jan 2019 - June 2021',
      location: 'Delhi, India',
responsibilities: [
        'Conducted VAPT, DAST, SAST and Red Teaming activities testing on Mobile & Web Apps, APIs, Networks, and Servers',
        'Enhanced the Unified Control List (Pentest Checklist) by integrating & updating pentest controls, leveraging the MITRE ATT&CK framework.',
        'Automated redundant tasks and simulating attack scenarios using Python & Shell scripting.',
        'Designed Trello Dashboards for technical training for new joinees.'
      ]
    }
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
    <section id="experience" className="section">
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
        <div className="relative">
          <div className="absolute left-4 md:left-1/2 transform md:-translate-x-px h-full w-px bg-gray-200 dark:bg-gray-700"></div>

          <div className="space-y-12">
            {experiences.map((exp, index) => (
              <div
                key={index}
                className={`relative flex items-center ${
                  index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                }`}
              >
                {/* Timeline dot */}
                <div className="absolute left-4 md:left-1/2 transform -translate-x-1/2 w-4 h-4 bg-blue-600 rounded-full border-4 border-white dark:border-gray-900 z-10"></div>

                {/* Card Content */}
                <div className={`ml-12 md:ml-0 md:w-1/2 ${index % 2 === 0 ? 'md:pr-12' : 'md:pl-12'}`}>
                  <div className="card p-6">
                  
                    <div className="mb-4">
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                      {exp.title}
                      </h3>
                      
                      <div className="text-blue-600 dark:text-blue-400 font-medium mb-2">
                      {exp.company}
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-300">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          {exp.duration}
                        </div>
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          {exp.location}
                        </div>
                      </div>
                    </div>

                    <ul className="space-y-2 text-gray-600 dark:text-gray-300">
                      {exp.responsibilities.map((point, i) => (
                        <li key={i} className="flex items-start">
                          <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                          <span className="leading-relaxed">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        )}
      </div>
    </section>
  );
};

export default Experience;
