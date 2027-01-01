import { useState, useEffect } from 'react';

interface AnimatedTextProps {
  texts: string[];
}

// Types each phrase, pauses, deletes it and moves to the next.
const AnimatedText = ({ texts }: AnimatedTextProps) => {
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [reducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (reducedMotion) return;
    const full = texts[index];
    const isComplete = !isDeleting && length === full.length;
    const timeout = setTimeout(
      () => {
        if (isComplete) setIsDeleting(true);
        else if (isDeleting && length === 0) {
          setIsDeleting(false);
          setIndex((index + 1) % texts.length);
        } else setLength(length + (isDeleting ? -1 : 1));
      },
      isComplete ? 2000 : isDeleting ? 50 : 100
    );
    return () => clearTimeout(timeout);
  }, [index, length, isDeleting, reducedMotion, texts]);

  if (reducedMotion) return <>{texts.join(' · ')}</>;

  return (
    <>
      <span className="sr-only">{texts.join(', ')}</span>
      <span aria-hidden="true">
        {texts[index].slice(0, length)}
        <span className="animate-pulse">|</span>
      </span>
    </>
  );
};

export default AnimatedText;
