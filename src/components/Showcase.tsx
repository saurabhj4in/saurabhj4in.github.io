import Projects from './Projects';
import Certifications from './Certifications';

const Showcase = () => (
  <section id="projects" className="section section-alt">
    <div className="max-w-[96rem] mx-auto px-4 sm:px-6 lg:px-10 grid lg:grid-cols-[3fr_2fr] gap-10 xl:gap-12">
      <Projects />
      <Certifications />
    </div>
  </section>
);

export default Showcase;
