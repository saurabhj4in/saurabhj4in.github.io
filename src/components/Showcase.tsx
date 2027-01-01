import Projects from './Projects';
import Certifications from './Certifications';

const Showcase = () => (
  <section id="projects" className="section section-alt">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[3fr_2fr] gap-10 lg:gap-8">
      <Projects />
      <Certifications />
    </div>
  </section>
);

export default Showcase;
