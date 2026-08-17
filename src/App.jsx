import { useCallback, useEffect, useState } from "react";
import { About } from "./components/About";
import { Characters } from "./components/Characters";
import { Consumerism } from "./components/Consumerism";
import { CustomCursor } from "./components/CustomCursor";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { InitiationGate } from "./components/InitiationGate";
import { Loader } from "./components/Loader";
import { Quotes } from "./components/Quotes";
import { Recruitment } from "./components/Recruitment";
import { Ritual } from "./components/Ritual";
import { ScrollProgress } from "./components/ScrollProgress";
import { SoundToggle } from "./components/SoundToggle";
import { useCinematicExperience } from "./hooks/useCinematicExperience";

export default function App() {
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const updateScrollProgress = useCallback((value) => setScrollProgress(value), []);

  // Do not initialize heavy scroll effects while the initiation sequence is on screen.
  useCinematicExperience({ onProgress: updateScrollProgress, enabled: isLoaded && hasEntered });

  useEffect(() => {
    let progress = 0;
    let revealTimer;
    let failSafeTimer;
    const timer = window.setInterval(() => {
      progress += Math.floor(Math.random() * 12) + 7;
      if (progress >= 100) {
        progress = 100;
        window.clearInterval(timer);
        window.clearTimeout(failSafeTimer);
        revealTimer = window.setTimeout(() => setIsLoaded(true), 420);
      }
      setLoadingProgress(progress);
    }, 110);

    failSafeTimer = window.setTimeout(() => {
      window.clearInterval(timer);
      setLoadingProgress(100);
      setIsLoaded(true);
    }, 5000);

    return () => {
      window.clearInterval(timer);
      window.clearTimeout(revealTimer);
      window.clearTimeout(failSafeTimer);
    };
  }, []);

  return (
    <>
      {!isLoaded && <Loader progress={loadingProgress} />}
      <ScrollProgress progress={scrollProgress} />
      <CustomCursor />
      <canvas className="grain-canvas" aria-hidden="true" />
      {!hasEntered && isLoaded && <InitiationGate onEnter={() => setHasEntered(true)} />}
      <div className={`site-shell ${hasEntered ? "site-entered" : "site-blocked"}`} aria-busy={!isLoaded}>
        <nav className="site-nav" aria-label="Primary">
          <a className="nav-mark magnetic" href="#hero">FC</a>
          <div>
            <a href="#initiation">You</a>
            <a href="#rules">Rules</a>
            <a href="#recruitment">Join</a>
          </div>
        </nav>
        <Hero />
        <About />
        <Characters />
        <Consumerism />
        <Ritual />
        <Quotes />
        <Recruitment />
        <Footer />
      </div>
      <SoundToggle />
    </>
  );
}
