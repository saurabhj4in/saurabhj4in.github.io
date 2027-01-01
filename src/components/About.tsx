import type { ReactNode } from 'react';
import { Award, BookOpen, Cloud, ShieldCheck, TrendingUp, Wrench } from 'lucide-react';
import CountUp from './CountUp';
import AnimatedText from './AnimatedText';

const roles = ['Security Engineer', 'Penetration Tester', 'Red Teamer', 'Cloud Security'];

const About = () => {
  const badge = (id: string) => `https://www.credly.com/badges/${id}`;
  const awsLink = (id: string, name: string) => (
    <a href={badge(id)} target="_blank" rel="noopener noreferrer" className="link underline">
      {name}
    </a>
  );

  const stats: { icon: typeof Award; value: ReactNode; label: ReactNode; url?: string }[] = [
    { icon: TrendingUp, value: <CountUp end={7} suffix="+" />, label: 'Years of Experience' },
    { icon: Award, value: <CountUp end={6} />, label: 'Certifications' },
    { icon: Wrench, value: <CountUp end={4} />, label: 'Open-Source Tools' },
    { icon: BookOpen, value: <CountUp end={17} />, label: 'Security Articles' },
    {
      icon: ShieldCheck,
      value: 'OSCP',
      label: 'Offensive Security Certified',
      url: badge('dda52e90-2942-4be9-b9a5-da345154065f'),
    },
    {
      icon: Cloud,
      value: 'AWS ×2',
      label: (
        <>
          {awsLink('b4da644d-3f3b-4df1-8945-9ebf22026340', 'Solutions Architect')} &amp;{' '}
          {awsLink('b0644b5f-70d9-48a4-9a7e-a2cb18a31060', 'Cloud Practitioner')}
        </>
      ),
    },
  ];

  return (
    <section id="about" className="section pt-24 md:pt-28">
      <div className="max-w-[96rem] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div className="space-y-6">
            <div className="flex items-center gap-5">
              <img
                src="https://avatars.githubusercontent.com/u/32647371?v=4"
                alt="Saurabh Jain"
                className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
              />
              <div className="min-w-0">
                <h1 className="page-title !mb-1">
                  Hi, I'm <span className="text-blue-700 dark:text-blue-400">Saurabh Jain</span>
                </h1>
                <p className="min-h-[1.75rem] text-lg font-medium text-gray-600 dark:text-gray-300">
                  <AnimatedText texts={roles} />
                </p>
              </div>
            </div>

            <div className="space-y-4 text-gray-600 dark:text-gray-300 leading-relaxed">
              <p>
                I've always been more interested in how things can break than simply how they're
                supposed to work. That curiosity has shaped my journey as an OSCP-certified Security
                Engineer over the past 7+ years.
              </p>
              <p>
                My experience spans web, mobile, network, infrastructure and cloud pentesting, red
                teaming, and security automation using Python and Shell. I work across AppSec, cloud
                security, compliance and vendor management, turning offensive findings into practical
                security improvements. Lately, I've been exploring agentic AI security.
              </p>
              <p>
                Outside work, I build open-source security tools like DockProber, Git-Recon,
                commit-analyser and email-auth-auditor, hunt bugs through responsible disclosure and
                share what I learn with the security community.
              </p>
              <p>
                For me, security is about asking better questions, challenging assumptions and
                building stronger systems.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat) => {
                const content = (
                  <>
                    <stat.icon className="h-6 w-6 mb-2 text-blue-600 dark:text-blue-400" />
                    <div className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                      {stat.value}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">
                      {stat.label}
                    </p>
                  </>
                );
                const box = 'card p-5 flex flex-col items-center text-center';

                return stat.url ? (
                  <a
                    key="oscp"
                    href={stat.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${stat.label}: view credential`}
                    className={`${box} card-link group`}
                  >
                    {content}
                    <span className="mt-1 text-xs link group-hover:underline">View credential</span>
                  </a>
                ) : (
                  <div key={typeof stat.label === 'string' ? stat.label : 'aws'} className={box}>
                    {content}
                  </div>
                );
              })}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
                Worked with
              </p>
              <div className="flex flex-wrap gap-2">
                {['Grab', 'WebEngage', 'Zeta', 'Safe Security', 'ShyftLabs'].map((company) => (
                  <span key={company} className="tag">
                    {company}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;