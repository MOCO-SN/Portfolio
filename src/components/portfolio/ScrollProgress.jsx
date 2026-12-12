import { useEffect, useState } from 'react';

export default function ScrollProgress() {
  const [widthPct, setWidthPct] = useState(0);

  useEffect(() => {
    let ticking = false;

    const updateScrollProgress = () => {
      const windowHeight = window.innerHeight;
      const fullHeight = document.documentElement.scrollHeight || document.body.clientHeight;
      const maxScroll = fullHeight - windowHeight;
      if (maxScroll <= 0) {
        setWidthPct(0);
        return;
      }
      const percentScrolled = (window.scrollY / maxScroll) * 100;
      setWidthPct(Math.min(100, Math.max(0, percentScrolled)));
    };

    updateScrollProgress();

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateScrollProgress();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateScrollProgress);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateScrollProgress);
    };
  }, []);

  return <div className="scroll-line" style={{ width: `${widthPct}%` }} />;
}
