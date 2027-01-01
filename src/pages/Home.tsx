import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { scrollToSection } from '../utils/scrollToSection';
import Hero from '../components/Hero';
import About from '../components/About';
import Certifications from '../components/Certifications';
import Skills from '../components/Skills';
import Experience from '../components/Experience';

const Home = () => {
  const { state } = useLocation();

  useEffect(() => {
    if (!state?.section) return;
    const frame = requestAnimationFrame(() => scrollToSection(state.section));
    return () => cancelAnimationFrame(frame);
  }, [state]);

  return (
    <>
      <Hero />
      <About />
      <Certifications />
      <Skills />
      <Experience />
    </>
  );
};

export default Home;