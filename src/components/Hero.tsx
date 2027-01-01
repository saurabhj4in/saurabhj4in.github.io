import { ArrowDown, Download } from 'lucide-react';

const Hero = () => {
  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section id="home" className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <div className="mb-8">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-gray-900 dark:text-white mb-4">
              Hi, I'm{' '}
              <span className="text-blue-700 dark:text-blue-400">
                Saurabh Jain
              </span>
            </h1>
            <div className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-6">
              Security Engineer · Penetration Tester · Red Teamer · Cloud Security
            </div>
          </div>

          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-8 leading-relaxed">
          A security engineer who thrives on finding flaws before attackers do, turning risk into resilience. I love designing defenses from the ground up and transforming vulnerabilities into hardened systems.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center flex-wrap">
            <button
              onClick={() => scrollToSection('#experience')}
              className="group btn-primary"
            >
              View Experience
              <ArrowDown className="ml-2 h-5 w-5 group-hover:translate-y-1 transition-transform duration-300" />
            </button>
            <a
              href="/Saurabh_Jain_Resume.pdf"
              download
              className="btn-secondary"
            >
              Download Resume
              <Download className="ml-2 h-5 w-5" />
            </a>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Hero;