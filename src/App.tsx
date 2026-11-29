import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PreloaderAndChrome } from './components/PreloaderAndChrome';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProjectsSection } from './components/ProjectsSection';
import { AboutSkillsExperience } from './components/AboutSkillsExperience';
import { ServicesArchiveContact } from './components/ServicesArchiveContact';
import { ProjectItem } from './data/projects';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [introReady, setIntroReady] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  const handleIntroReady = useCallback(() => {
    setIntroReady(true);
  }, []);

  useEffect(() => {
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      touchMultiplier: 2,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      document.body.style.overflow = '';
    };
  }, []);

  const [mobileMenuLocked, setMobileMenuLocked] = useState(false);

  useEffect(() => {
    const locked = mobileMenuLocked || selectedProject !== null;
    if (locked) {
      lenisRef.current?.stop();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      lenisRef.current?.start();
    }
  }, [mobileMenuLocked, selectedProject]);

  const handleMobileMenuScrollLock = useCallback((locked: boolean) => {
    setMobileMenuLocked(locked);
  }, []);

  const handleNavigate = useCallback((targetId: string) => {
    // Ensure scroll is unlocked before Lenis performs smooth scroll
    document.body.style.overflow = '';
    lenisRef.current?.start();

    if (targetId === '#home') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 1.2 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const el = document.querySelector(targetId);
    if (el) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el as HTMLElement, { offset: -16, duration: 1.25 });
      } else {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#fbf9f8] text-[#0A0A0A] relative">
      <PreloaderAndChrome onIntroReady={handleIntroReady} />
      <Header
        onNavigate={handleNavigate}
        introReady={introReady}
        onScrollLockChange={handleMobileMenuScrollLock}
        pageContentRef={mainRef}
      />

      <main ref={mainRef} id="page-main" className="pt-20 origin-top">
        <HeroSection introReady={introReady} onNavigate={handleNavigate} />
        <ProjectsSection
          selectedProject={selectedProject}
          onSelectProject={setSelectedProject}
        />
        <AboutSkillsExperience onOpenProject={setSelectedProject} />
        <ServicesArchiveContact
          onNavigate={handleNavigate}
          onOpenProject={setSelectedProject}
        />
      </main>
    </div>
  );
}
