import { Link, useLocation, useNavigate } from 'react-router-dom';
import { scrollToSection } from '../utils/scrollToSection';

const Footer = () => {
  const socialLinks = [
    {
      name: 'LinkedIn',
      url: 'https://www.linkedin.com/in/saurabh-jain-503991165/'
    },
    {
      name: 'GitHub',
      url: 'https://github.com/saurabhj4in'
    },
    {
      name: 'X',
      url: 'https://x.com/saurabh_ja1n'
    }
  ];

  const platformLinks = [
    {
      name: 'Medium',
      url: 'https://saurabh-jain.medium.com/'
    },
    {
      name: 'PentesterLab',
      url: 'https://pentesterlab.com/profile/saurabh_ja1n'
    },
    {
      name: 'TryHackMe',
      url: 'https://tryhackme.com/p/sjain'
    }
  ];

  const location = useLocation();
  const navigate = useNavigate();

  const goToSection = (id: string) => {
    if (location.pathname === '/') scrollToSection(id);
    else navigate('/', { state: { section: id } });
  };

  const linkClass = 'py-1.5 text-sm text-gray-300 hover:text-white hover:underline';
  const sections = [
    ['about', 'About'],
    ['projects', 'Projects'],
    ['certifications', 'Certifications'],
    ['skills', 'Skills'],
    ['experience', 'Experience'],
  ];

  return (
    <footer className="bg-gray-900 dark:bg-gray-950 text-white relative z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-6">
          {sections.map(([id, label]) => (
            <button key={id} onClick={() => goToSection(id)} className={linkClass}>
              {label}
            </button>
          ))}
          <Link to="/contact" className={linkClass}>
            Contact
          </Link>
        </nav>

        <div className="flex flex-wrap items-center justify-center gap-x-6">
          {[...socialLinks, ...platformLinks].map((link) => (
            <a key={link.name} href={link.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
              {link.name}
            </a>
          ))}
        </div>

        <p className="text-center text-sm text-gray-400">
          © {new Date().getFullYear()} Saurabh Jain
        </p>
      </div>
    </footer>
  );
};

export default Footer;
