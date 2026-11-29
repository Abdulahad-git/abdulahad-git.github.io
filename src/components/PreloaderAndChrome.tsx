import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SITE } from '../data/site';

interface PreloaderAndChromeProps {
  onIntroReady: () => void;
}

export function PreloaderAndChrome({ onIntroReady }: PreloaderAndChromeProps) {
  const [percent, setPercent] = useState(0);
  const [hidden, setHidden] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seen = sessionStorage.getItem('portfolio_intro_seen') === 'true';
    return reduced || seen;
  });

  const preloaderRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const cursorDotRef = useRef<HTMLDivElement | null>(null);
  const cursorRingRef = useRef<HTMLDivElement | null>(null);
  const skippedRef = useRef(false);

  // Preloader sequence
  useEffect(() => {
    if (hidden) {
      onIntroReady();
      return;
    }

    const counterObj = { val: 0 };
    const finish = () => {
      if (skippedRef.current) return;
      skippedRef.current = true;
      sessionStorage.setItem('portfolio_intro_seen', 'true');

      if (preloaderRef.current) {
        gsap.to(preloaderRef.current, {
          yPercent: -100,
          duration: 0.75,
          ease: 'power4.inOut',
          onComplete: () => {
            setHidden(true);
            onIntroReady();
          },
        });
      } else {
        setHidden(true);
        onIntroReady();
      }
    };

    const tween = gsap.to(counterObj, {
      val: 100,
      duration: 1.35,
      ease: 'power2.inOut',
      onUpdate: () => {
        setPercent(Math.floor(counterObj.val));
      },
      onComplete: finish,
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        tween.kill();
        finish();
      }
    };

    window.addEventListener('keydown', onKeyDown, { once: true });

    return () => {
      tween.kill();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [hidden, onIntroReady]);

  // Scroll Progress Bar + Custom Cursor
  useEffect(() => {
    const onScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${progress}%`;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    const dot = cursorDotRef.current;
    const ring = cursorRingRef.current;

    if (!hasFinePointer || isReduced || !dot || !ring) {
      return () => window.removeEventListener('scroll', onScroll);
    }

    document.body.classList.add('has-custom-cursor');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      gsap.to(dot, { x: mouseX, y: mouseY, duration: 0.05, ease: 'none' });

      const target = e.target as HTMLElement | null;
      if (target) {
        const interactive = target.closest('a, button, [role="button"], .service-row');
        if (interactive) {
          document.body.classList.add('cursor-active');
        } else {
          document.body.classList.remove('cursor-active');
        }

        const onDark = target.closest('#services, #contact');
        if (onDark) {
          document.body.classList.add('cursor-on-dark');
        } else {
          document.body.classList.remove('cursor-on-dark');
        }
      }
    };

    const tick = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      gsap.set(ring, { x: ringX, y: ringY });
    };

    window.addEventListener('mousemove', onMouseMove);
    gsap.ticker.add(tick);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
      gsap.ticker.remove(tick);
      document.body.classList.remove('has-custom-cursor', 'cursor-active', 'cursor-on-dark');
    };
  }, []);

  const handleSkip = () => {
    if (skippedRef.current) return;
    skippedRef.current = true;
    sessionStorage.setItem('portfolio_intro_seen', 'true');
    if (preloaderRef.current) {
      gsap.to(preloaderRef.current, {
        yPercent: -100,
        duration: 0.55,
        ease: 'power4.inOut',
        onComplete: () => {
          setHidden(true);
          onIntroReady();
        },
      });
    } else {
      setHidden(true);
      onIntroReady();
    }
  };

  return (
    <>
      {/* SVG Noise Film-Grain Overlay */}
      <div aria-hidden="true" className="grain-overlay">
        <svg height="100%" width="100%">
          <filter id="noiseFilter">
            <feTurbulence
              baseFrequency="0.8"
              numOctaves="3"
              result="noise"
              stitchTiles="stitch"
              type="fractalNoise"
            />
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0"
            />
          </filter>
          <rect filter="url(#noiseFilter)" height="100%" width="100%" />
        </svg>
      </div>

      {/* Scroll Progress Bar */}
      <div
        ref={progressBarRef}
        id="scroll-progress"
        className="fixed top-0 left-0 h-[2px] bg-[#F24E2B] z-[10001] pointer-events-none"
        style={{ width: '0%' }}
      />

      {/* Custom Cursor Elements */}
      <div
        ref={cursorDotRef}
        aria-hidden="true"
        className="custom-cursor-dot hidden md:block"
      />
      <div
        ref={cursorRingRef}
        aria-hidden="true"
        className="custom-cursor-ring hidden md:block"
      />

      {/* Fullscreen Editorial Preloader */}
      {!hidden && (
        <div
          ref={preloaderRef}
          id="preloader"
          role="button"
          tabIndex={0}
          aria-label="Skip loading animation"
          onClick={handleSkip}
          className="fixed inset-0 z-[9999] bg-[#0A0A0A] text-white flex flex-col justify-between p-8 md:p-14 select-none cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="text-xs tracking-[0.16em] uppercase text-neutral-400 font-sans font-medium">
              {SITE.role}
            </div>
            <div className="text-xs tracking-wider text-neutral-400 font-sans">
              Click anywhere to skip
            </div>
          </div>

          <div className="max-w-[1100px] w-full mx-auto flex flex-col items-start justify-center my-auto">
            <div className="font-editorial text-7xl sm:text-8xl md:text-9xl font-normal tracking-tight text-white flex items-baseline tabular-nums">
              <span>{percent}</span>
              <span className="text-[#F24E2B] text-5xl sm:text-6xl md:text-7xl ml-1 font-editorial">
                %
              </span>
            </div>
            <div className="w-full h-[1px] bg-neutral-800 mt-6 relative overflow-hidden">
              <div
                className="h-full bg-[#F24E2B] transition-none"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs sm:text-sm font-sans text-neutral-400">
            <span className="font-normal tracking-tight text-white">{SITE.wordmark}</span>
            <span className="text-neutral-500 text-[11px] tracking-wider uppercase">
              Loading experience
            </span>
          </div>
        </div>
      )}
    </>
  );
}
