import { Shield, Award, BookOpen, TrendingUp } from 'lucide-react';
import CountUp from './CountUp';

const About = () => {
  const stats = [
    { icon: TrendingUp, number: 7, suffix: '+', label: 'Years of Experience' },
    { icon: Shield, number: 1000, suffix: '+', label: 'Man-hours Saved at Grab' },
    { icon: Award, number: 6, suffix: '', label: 'Certifications' },
    { icon: BookOpen, number: 17, suffix: '', label: 'Security Articles' },
  ];

  return (
    <section id="about" className="section section-alt">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="section-title">
            About Me
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div className="space-y-6">
            <div className="flex items-center gap-5">
              <img
                src="https://avatars.githubusercontent.com/u/32647371?v=4"
                alt="Saurabh Jain"
                className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
              />
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Who I Am
                </h3>
                <p className="text-blue-600 dark:text-blue-400 font-medium">
                  Security Engineer · Breaker &amp; Builder
                </p>
              </div>
            </div>

            <div className="space-y-4 text-gray-600 dark:text-gray-300 leading-relaxed">
              <p>
                Security has always been about curiosity first, and over 7+ years that curiosity
                has taken me across VAPT on web, mobile, network, infrastructure, and cloud, red
                team exercises, and automating recon and attack simulation with Python and Shell
                scripting.
              </p>
              <p>
                My work spans AppSec, cloud security, compliance, and vendor management, turning
                offensive findings into controls that actually shift posture. I've also been deep
                in agentic AI security lately, which is one of the more interesting problems in
                the space right now.
              </p>
              <p>
                On the side, I've built a suite of open-source security tools — including DockProber,
                Git-Recon, commit-analyser, and email-auth-auditor — that I use in the
                field and share with the community. I hunt bugs through responsible disclosure and
                write regularly about what I learn. OSCP certified, and always in the middle of
                something new.
              </p>
            </div>

            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
                Worked with
              </p>
              <div className="flex flex-wrap gap-2">
                {['Grab', 'WebEngage', 'Zeta', 'Safe Security', 'ShyftLabs'].map((company) => (
                  <span
                    key={company}
                    className="tag"
                  >
                    {company}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="card p-5"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="mb-2">
                    <stat.icon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                    <CountUp end={stat.number} suffix={stat.suffix} />
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">
                    {stat.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;