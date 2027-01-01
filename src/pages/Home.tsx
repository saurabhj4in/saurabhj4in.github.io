import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { scrollToSection } from '../utils/scrollToSection';
import About from '../components/About';
import Showcase from '../components/Showcase';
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
      <About />
      <Showcase />
      <Skills />
      <Experience />
    </>
  );
};

export default Home;