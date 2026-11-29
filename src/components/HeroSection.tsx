import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SquareDotField } from './SquareDotField';
import { SITE } from '../data/site';
import { PROJECTS } from '../data/projects';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  introReady: boolean;
  onNavigate: (sectionId: string) => void;
}

export function HeroSection({ introReady, onNavigate }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const rightColRef = useRef<HTMLDivElement | null>(null);
  const bobArrowRef = useRef<HTMLSpanElement | null>(null);
  const marqueeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!introReady) return;

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-line',
        { yPercent: 115, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.95,
          stagger: 0.1,
          ease: 'power4.out',
          delay: 0.1,
        },
      );

      gsap.fromTo(
        '#hero-bio',
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.25 },
      );

      gsap.fromTo(
        '#hero-ctas',
        { scale: 0.95, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.75, ease: 'back.out(1.4)', delay: 0.35 },
      );

      gsap.fromTo(
        '#hero-divider-strip',
        { opacity: 0, scaleX: 0 },
        { opacity: 1, scaleX: 1, duration: 0.8, ease: 'power3.out', delay: 0.4 },
      );

      // Stats integer count-up
      ScrollTrigger.create({
        trigger: '#stats-section',
        start: 'top 90%',
        once: true,
        onEnter: () => {
          document.querySelectorAll('.stat-counter').forEach((el) => {
            const target = parseInt(el.getAttribute('data-target') || '0', 10);
            gsap.fromTo(
              el,
              { innerText: 0 },
              {
                innerText: target,
                duration: 1.2,
                ease: 'power3.out',
                snap: { innerText: 1 },
              },
            );
          });
        },
      });

      if (bobArrowRef.current) {
        gsap.to(bobArrowRef.current, {
          y: 4,
          repeat: -1,
          yoyo: true,
          ease: 'power1.inOut',
          duration: 0.9,
        });
      }

      const tracks = document.querySelectorAll('.marquee-track');
      if (tracks.length) {
        const marqueeTween = gsap.to(tracks, {
          xPercent: -100,
          repeat: -1,
          duration: 24,
          ease: 'none',
        });

        ScrollTrigger.create({
          trigger: '#home',
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => {
            const velocity = Math.min(Math.abs(self.getVelocity() / 300), 3.5);
            gsap.to(marqueeTween, {
              timeScale: 1 + velocity,
              duration: 0.3,
              overwrite: 'auto',
            });
          },
        });
      }

      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px) and (pointer: fine)', () => {
        if (headlineRef.current) {
          gsap.to(headlineRef.current, {
            y: -28,
            ease: 'none',
            scrollTrigger: {
              trigger: '#home',
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
            },
          });
        }
        if (rightColRef.current) {
          gsap.to(rightColRef.current, {
            y: 16,
            ease: 'none',
            scrollTrigger: {
              trigger: '#home',
              start: 'top top',
              end: 'bottom top',
              scrub: 1.2,
            },
          });
        }
      });
    }, heroRef);

    return () => ctx.revert();
  }, [introReady]);

  const hasSocials = Boolean(SITE.linkedinUrl || SITE.githubUrl || SITE.twitterUrl);

  return (
    <section
      ref={heroRef}
      id="home"
      data-purpose="hero-section"
      className="pt-16 lg:pt-20 pb-8 overflow-hidden relative"
    >
      <SquareDotField
        heroRef={heroRef}
        headlineRef={headlineRef}
        revealed={introReady}
      />

      <div className="max-w-[1100px] mx-auto px-6 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Two-Tone Editorial Headline */}
          <div className="lg:col-span-7" id="hero-headline-wrapper">
            <h1
              ref={headlineRef}
              id="hero-title"
              className="font-editorial text-[36px] sm:text-5xl lg:text-[62px] leading-[1.1] lg:leading-[1.06] tracking-[-0.01em] lg:tracking-[-0.02em] font-normal text-[#0A0A0A] text-balance"
            >
              <span className="block overflow-hidden pb-1">
                <span className="hero-line block will-change-transform">
                  {SITE.hero.headlineDark}
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="hero-line block will-change-transform text-[#6B6B6B]">
                  {SITE.hero.headlineMutedBefore}
                  <em className="italic">{SITE.hero.headlineMutedItalic}</em>
                  {SITE.hero.headlineMutedAfter}
                </span>
              </span>
            </h1>
          </div>

          {/* Right Column: Concise Bio & Action Buttons */}
          <div
            ref={rightColRef}
            className="lg:col-span-5 flex flex-col justify-center lg:pt-2"
          >
            <p
              id="hero-bio"
              className="text-base sm:text-lg text-[#6B6B6B] font-normal leading-relaxed mb-8 will-change-transform"
            >
              {SITE.hero.bio}
            </p>

            <div id="hero-ctas" className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('#contact')}
                className="btn-roll relative overflow-hidden inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#F24E2B] text-white text-sm font-semibold tracking-wide transition-colors duration-300 group whitespace-nowrap shrink-0"
              >
                <span className="absolute inset-0 w-full h-full bg-[#D93E1D] transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out rounded-full pointer-events-none" />
                <span className="relative z-10 roll-text">
                  <span>{SITE.hero.primaryCta}</span>
                  <span>{SITE.hero.primaryCta}</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('#projects')}
                className="btn-roll relative overflow-hidden inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#0A0A0A] text-white text-sm font-semibold tracking-wide transition-colors duration-300 group whitespace-nowrap shrink-0"
              >
                <span className="absolute inset-0 w-full h-full bg-neutral-800 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out rounded-full pointer-events-none" />
                <span className="relative z-10 flex items-center roll-text">
                  <span>
                    {SITE.hero.secondaryCta}{' '}
                    <span className="ml-1 text-sm leading-none inline-block">↗</span>
                  </span>
                  <span>
                    {SITE.hero.secondaryCta}{' '}
                    <span className="ml-1 text-sm leading-none inline-block">↗</span>
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Editorial Bottom Strip */}
        <div
          id="hero-divider-strip"
          className="mt-20 pt-6 border-t border-[#E8E8E8] flex flex-wrap items-center justify-between gap-4 origin-left"
        >
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs sm:text-sm">
            <span className="font-semibold text-[#F24E2B] tracking-wider tabular-nums">
              {SITE.hero.index}
            </span>
            <span aria-hidden="true" className="text-[#6B6B6B]">
              /
            </span>
            <span className="font-semibold text-[#0A0A0A]">{SITE.name}</span>
            <span aria-hidden="true" className="text-[#6B6B6B]">
              /
            </span>
            <span className="text-[#6B6B6B]">{SITE.role}</span>
            {SITE.availability && (
              <>
                <span aria-hidden="true" className="hidden sm:inline text-[#6B6B6B]">
                  ·
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-emerald-800 text-xs font-medium">
                  <span className="w-1.5 h-1.5 bg-emerald-600 inline-block" aria-hidden="true" />
                  <span>{SITE.availability}</span>
                </span>
              </>
            )}
          </div>

          <a
            href="#projects"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#projects');
            }}
            className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#6B6B6B] hover:text-[#0A0A0A] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>SELECTED WORK</span>
            <span ref={bobArrowRef} className="inline-block transform">
              ↓
            </span>
          </a>
        </div>

        {/* Metrics & Social Proof Divider Row */}
        <div
          id="stats-section"
          data-purpose="metrics-and-social"
          className="mt-10 pt-10 border-t border-[#E8E8E8] grid grid-cols-1 md:grid-cols-12 gap-8 items-center"
        >
          <div className="md:col-span-7 grid grid-cols-3 gap-4 sm:gap-8">
            <div className="stat-card">
              <div className="font-editorial text-[34px] sm:text-[56px] leading-none font-normal text-[#0A0A0A] tracking-tight tabular-nums">
                {SITE.stats.yearsValue}
              </div>
              <div className="mt-2.5 text-[10px] sm:text-[11px] font-medium tracking-[0.08em] sm:tracking-[0.1em] uppercase text-[#6B6B6B]">
                {SITE.stats.yearsLabel}
              </div>
            </div>

            <div className="stat-card">
              <div className="font-editorial text-[34px] sm:text-[56px] leading-none font-normal text-[#0A0A0A] tracking-tight tabular-nums">
                <span className="stat-counter" data-target={PROJECTS.length}>
                  {PROJECTS.length}
                </span>
              </div>
              <div className="mt-2.5 text-[10px] sm:text-[11px] font-medium tracking-[0.08em] sm:tracking-[0.1em] uppercase text-[#6B6B6B]">
                {SITE.stats.featuredLabel}
              </div>
            </div>

            <div className="stat-card">
              <div className="font-editorial text-[34px] sm:text-[56px] leading-none font-normal text-[#0A0A0A] tracking-tight tabular-nums">
                <span className="stat-counter" data-target={SITE.stats.domainsCount}>
                  {SITE.stats.domainsCount}
                </span>
              </div>
              <div className="mt-2.5 text-[10px] sm:text-[11px] font-medium tracking-[0.08em] sm:tracking-[0.1em] uppercase text-[#6B6B6B]">
                {SITE.stats.domainsLabel}
              </div>
              <div className="mt-1 text-[10px] sm:text-[11px] text-[#6B6B6B]/85 leading-snug">
                {SITE.stats.domainsDescription}
              </div>
            </div>
          </div>

          {hasSocials && (
            <div className="md:col-span-5 flex flex-col sm:flex-row items-start sm:items-center justify-end gap-4">
              <span className="text-[11px] font-semibold tracking-widest uppercase text-[#6B6B6B] whitespace-nowrap">
                Connect
              </span>
              <div className="hidden sm:block w-12 h-[1px] bg-[#E8E8E8]" />
              <div className="flex items-center gap-2.5">
                {SITE.githubUrl && (
                  <a
                    aria-label="GitHub Profile"
                    href={SITE.githubUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                    className="w-10 h-10 rounded-full border border-[#E8E8E8] flex items-center justify-center text-[#0A0A0A] hover:border-[#0A0A0A] hover:text-[#F24E2B] transition-all duration-200"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                    </svg>
                  </a>
                )}

                {SITE.linkedinUrl && (
                  <a
                    aria-label="LinkedIn Profile"
                    href={SITE.linkedinUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                    className="w-10 h-10 rounded-full border border-[#E8E8E8] flex items-center justify-center text-[#0A0A0A] hover:border-[#0A0A0A] hover:text-[#F24E2B] transition-all duration-200"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                    </svg>
                  </a>
                )}

                {SITE.twitterUrl && (
                  <a
                    aria-label="X / Twitter Profile"
                    href={SITE.twitterUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                    className="w-10 h-10 rounded-full border border-[#E8E8E8] flex items-center justify-center text-[#0A0A0A] hover:border-[#0A0A0A] hover:text-[#F24E2B] transition-all duration-200"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Continuous Editorial Tech Marquee */}
      <div
        ref={marqueeRef}
        id="marquee-container"
        className="mt-14 py-4 border-y border-[#E8E8E8] overflow-hidden whitespace-nowrap flex select-none"
      >
        {[0, 1].map((dup) => (
          <div
            key={dup}
            aria-hidden={dup === 1}
            className="flex items-center gap-8 pr-8 marquee-track font-editorial text-2xl sm:text-3xl italic tracking-tight text-[#0A0A0A] shrink-0"
          >
            {SITE.hero.marquee.map((label, idx) => (
              <span key={`${dup}-${label}`} className="inline-flex items-center gap-8">
                <span className={idx % 2 === 0 ? 'stroke-marquee' : ''}>{label}</span>
                <span className="text-[#F24E2B] text-lg not-italic">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
