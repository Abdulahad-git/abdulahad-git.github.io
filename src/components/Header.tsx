import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SITE } from '../data/site';
import { PROJECTS } from '../data/projects';
import { ARCHIVE_ITEMS } from '../data/archive';

interface HeaderProps {
  onNavigate: (sectionId: string) => void;
  introReady: boolean;
  onScrollLockChange?: (locked: boolean) => void;
  pageContentRef?: React.RefObject<HTMLElement | null>;
}

type SectionKey = '#projects' | '#archive' | '#about' | '#contact';

const MOBILE_LINKS: { id: SectionKey; label: string; hasCount?: 'work' | 'archive' }[] = [
  { id: '#projects', label: 'Work', hasCount: 'work' },
  { id: '#archive', label: 'Archive', hasCount: 'archive' },
  { id: '#about', label: 'About' },
];

export function Header({
  onNavigate,
  introReady,
  onScrollLockChange,
  pageContentRef,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [workCount, setWorkCount] = useState(PROJECTS.length);
  const [archiveCount, setArchiveCount] = useState(ARCHIVE_ITEMS.length);
  const [activeSection, setActiveSection] = useState<SectionKey>('#projects');
  const [pressedId, setPressedId] = useState<string | null>(null);
  const [flashingId, setFlashingId] = useState<string | null>(null);
  const [markerTop, setMarkerTop] = useState<number | null>(null);

  // Refs for GSAP unified timeline & interactive accessibility
  const headerRef = useRef<HTMLElement | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);
  const btnPulseBorderRef = useRef<HTMLSpanElement | null>(null);
  const lineTopRef = useRef<HTMLSpanElement | null>(null);
  const lineMidRef = useRef<HTMLSpanElement | null>(null);
  const lineBotRef = useRef<HTMLSpanElement | null>(null);

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const navListRef = useRef<HTMLDivElement | null>(null);
  const linkRowRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const linkTextRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const countRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const dividerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ctaWrapRef = useRef<HTMLDivElement | null>(null);
  const ctaLinkRef = useRef<HTMLAnchorElement | null>(null);
  const ctaPulseRingRef = useRef<HTMLSpanElement | null>(null);
  const extrasRowRef = useRef<HTMLDivElement | null>(null);

  const menuTlRef = useRef<gsap.core.Timeline | null>(null);
  const isOpenRef = useRef(false);
  const shouldRestoreFocusRef = useRef(false);
  const navTimeoutRef = useRef<number | null>(null);
  const flashTimeoutRef = useRef<number | null>(null);

  // Swipe gesture refs
  const swipeStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startY: number;
    startTime: number;
    currentDelta: number;
    canDragClose: boolean;
  }>({
    active: false,
    pointerId: null,
    startY: 0,
    startTime: 0,
    currentDelta: 0,
    canDragClose: false,
  });

  // Nav superscript count-up
  useEffect(() => {
    if (!introReady) return;
    let frame = 0;
    const start = performance.now();
    const duration = 900;

    const animateCounts = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setWorkCount(Math.max(1, Math.round(eased * PROJECTS.length)));
      setArchiveCount(Math.max(1, Math.round(eased * ARCHIVE_ITEMS.length)));
      if (progress < 1) {
        frame = requestAnimationFrame(animateCounts);
      }
    };

    frame = requestAnimationFrame(animateCounts);
    return () => cancelAnimationFrame(frame);
  }, [introReady]);

  // Header scroll shrink & hide/reveal
  useEffect(() => {
    let lastScrollY = window.scrollY;
    const hideThreshold = 80;
    const scrollDelta = 8;

    const handleScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 20);

      if (!isOpenRef.current) {
        if (currentY > lastScrollY + scrollDelta && currentY > hideThreshold) {
          setHidden(true);
        } else if (currentY < lastScrollY - scrollDelta || currentY <= hideThreshold) {
          setHidden(false);
        }
      }

      lastScrollY = Math.max(0, currentY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll-spy to track active section for the orange square marker
  useEffect(() => {
    const sections: SectionKey[] = ['#projects', '#about', '#archive', '#contact'];
    const updateActiveSection = () => {
      const viewportMarker = window.scrollY + window.innerHeight * 0.35;
      let current: SectionKey = '#projects';
      for (const id of sections) {
        const el = document.querySelector(id) as HTMLElement | null;
        if (el && el.offsetTop <= viewportMarker) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    return () => window.removeEventListener('scroll', updateActiveSection);
  }, []);

  // Keep orange square marker aligned vertically with active link row
  useEffect(() => {
    const idx = MOBILE_LINKS.findIndex((item) => item.id === activeSection);
    if (idx === -1) {
      setMarkerTop(null);
      return;
    }
    const row = linkRowRefs.current[idx];
    if (row) {
      setMarkerTop(row.offsetTop + row.offsetHeight / 2 - 3);
    }
  }, [activeSection, mobileMenuOpen]);

  const setAnimationWillChange = useCallback((enabled: boolean) => {
    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    const pageEl = pageContentRef?.current;
    const val = enabled ? 'transform, opacity' : 'auto';
    if (panel) panel.style.willChange = enabled ? 'clip-path, transform' : 'auto';
    if (backdrop) backdrop.style.willChange = enabled ? 'opacity' : 'auto';
    if (pageEl) pageEl.style.willChange = val;
    if (lineTopRef.current) lineTopRef.current.style.willChange = enabled ? 'transform' : 'auto';
    if (lineMidRef.current) lineMidRef.current.style.willChange = enabled ? 'transform, opacity' : 'auto';
    if (lineBotRef.current) lineBotRef.current.style.willChange = enabled ? 'transform' : 'auto';
    linkTextRefs.current.forEach((el) => {
      if (el) el.style.willChange = val;
    });
  }, [pageContentRef]);

  // Build single unified GSAP timeline once on mount
  useEffect(() => {
    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    const topBar = lineTopRef.current;
    const midBar = lineMidRef.current;
    const botBar = lineBotRef.current;
    const btnPulse = btnPulseBorderRef.current;
    const ctaWrap = ctaWrapRef.current;
    const ctaPulse = ctaPulseRingRef.current;
    const extras = extrasRowRef.current;
    const pageEl = pageContentRef?.current;

    if (!panel || !backdrop || !topBar || !midBar || !botBar) return;

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const linkTexts = linkTextRefs.current.filter(Boolean) as HTMLSpanElement[];
    const counts = countRefs.current.filter(Boolean) as HTMLSpanElement[];
    const dividers = dividerRefs.current.filter(Boolean) as HTMLDivElement[];

    const ctx = gsap.context(() => {
      // Initial resting closed state
      gsap.set(backdrop, { autoAlpha: 0 });
      gsap.set(panel, {
        autoAlpha: 0,
        clipPath: isReduced ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)',
        y: 0,
      });

      if (!isReduced) {
        gsap.set(linkTexts, { yPercent: 110, opacity: 0 });
        gsap.set(counts, { opacity: 0, y: 6 });
        gsap.set(dividers, { scaleX: 0, transformOrigin: 'left center' });
        if (ctaWrap) gsap.set(ctaWrap, { y: 24, scale: 0.96, opacity: 0 });
        if (ctaPulse) gsap.set(ctaPulse, { scale: 1, opacity: 0 });
        if (extras) gsap.set(extras, { y: 12, opacity: 0 });
        if (btnPulse) gsap.set(btnPulse, { scale: 0.92, opacity: 0 });
      }

      const tl = gsap.timeline({
        paused: true,
        onStart: () => {
          setAnimationWillChange(true);
        },
        onComplete: () => {
          setAnimationWillChange(false);
          // Focus first link after open completes
          if (isOpenRef.current) {
            linkRowRefs.current[0]?.focus({ preventScroll: true });
          }
        },
        onReverseComplete: () => {
          if (panel) gsap.set(panel, { autoAlpha: 0, y: 0 });
          if (backdrop) gsap.set(backdrop, { autoAlpha: 0 });
          if (pageEl) gsap.set(pageEl, { clearProps: 'transform,opacity' });
          setAnimationWillChange(false);
          onScrollLockChange?.(false);

          if (shouldRestoreFocusRef.current) {
            shouldRestoreFocusRef.current = false;
            toggleBtnRef.current?.focus({ preventScroll: true });
          }
        },
      });

      if (isReduced) {
        // Reduced motion: clean 150ms opacity fade only
        tl.to(backdrop, { autoAlpha: 0.35, duration: 0.15, ease: 'none' }, 0)
          .to(panel, { autoAlpha: 1, duration: 0.15, ease: 'none' }, 0)
          .to(topBar, { y: 6, rotation: 45, duration: 0.15, ease: 'none' }, 0)
          .to(midBar, { opacity: 0, scaleX: 0, duration: 0.15, ease: 'none' }, 0)
          .to(botBar, { y: -6, rotation: -45, duration: 0.15, ease: 'none' }, 0);
      } else {
        // OPEN SEQUENCE (~0.90s total, expo.out)
        // 1. Hamburger -> X + brief orange border pulse (0.00s -> 0.40s)
        tl.to(topBar, { y: 6, rotation: 45, duration: 0.36, ease: 'expo.out' }, 0)
          .to(midBar, { scaleX: 0, opacity: 0, duration: 0.2, ease: 'expo.out' }, 0)
          .to(botBar, { y: -6, rotation: -45, duration: 0.36, ease: 'expo.out' }, 0);

        if (btnPulse) {
          tl.fromTo(
            btnPulse,
            { scale: 0.94, opacity: 0.95 },
            { scale: 1.14, opacity: 0, duration: 0.4, ease: 'expo.out' },
            0,
          );
        }

        // 2. Backdrop fade + subtle page depth scale (0.00s)
        tl.to(backdrop, { autoAlpha: 0.35, duration: 0.45, ease: 'expo.out' }, 0);
        if (pageEl) {
          tl.to(
            pageEl,
            { scale: 0.985, opacity: 0.88, duration: 0.55, ease: 'expo.out' },
            0,
          );
        }

        // 3. Panel top-to-bottom clip-path wipe (0.00s -> 0.70s)
        tl.set(panel, { autoAlpha: 1 }, 0).to(
          panel,
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'expo.out' },
          0,
        );

        // 4. Hairline dividers draw left-to-right (0.15s)
        if (dividers.length) {
          tl.to(
            dividers,
            { scaleX: 1, duration: 0.4, stagger: 0.06, ease: 'expo.out' },
            0.15,
          );
        }

        // 5. Links mask reveal with 0.07s stagger starting at 0.15s
        if (linkTexts.length) {
          tl.to(
            linkTexts,
            { yPercent: 0, opacity: 1, duration: 0.45, stagger: 0.07, ease: 'expo.out' },
            0.15,
          );
        }

        // 6. Counts fade in 0.10s after their respective link (0.25s, 0.32s)
        counts.forEach((countEl, idx) => {
          tl.to(
            countEl,
            { opacity: 1, y: 0, duration: 0.3, ease: 'expo.out' },
            0.25 + idx * 0.07,
          );
        });

        // 7. "Get in touch" pill fades up & scales (0.42s -> 0.80s)
        if (ctaWrap) {
          tl.to(
            ctaWrap,
            { y: 0, scale: 1, opacity: 1, duration: 0.38, ease: 'expo.out' },
            0.42,
          );
        }

        // 8. Socials + "Available for work" row fades in last (0.56s -> 0.86s)
        if (extras) {
          tl.to(
            extras,
            { y: 0, opacity: 1, duration: 0.3, ease: 'expo.out' },
            0.56,
          );
        }

        // 9. One-shot attention pulse ring around "Get in touch" pill (0.72s -> 0.90s)
        if (ctaPulse) {
          tl.fromTo(
            ctaPulse,
            { scale: 1, opacity: 0.65 },
            { scale: 1.12, opacity: 0, duration: 0.18, ease: 'expo.out' },
            0.72,
          );
        }
      }

      menuTlRef.current = tl;
    });

    return () => {
      if (navTimeoutRef.current !== null) window.clearTimeout(navTimeoutRef.current);
      if (flashTimeoutRef.current !== null) window.clearTimeout(flashTimeoutRef.current);
      menuTlRef.current?.kill();
      menuTlRef.current = null;
      ctx.revert();
      onScrollLockChange?.(false);
    };
  }, [onScrollLockChange, pageContentRef, setAnimationWillChange]);

  const openMenu = useCallback(() => {
    if (window.innerWidth >= 1024) return;
    if (isOpenRef.current) return;

    if (navTimeoutRef.current !== null) {
      window.clearTimeout(navTimeoutRef.current);
      navTimeoutRef.current = null;
    }

    isOpenRef.current = true;
    setHidden(false);
    setMobileMenuOpen(true);
    onScrollLockChange?.(true);

    const tl = menuTlRef.current;
    if (tl) {
      tl.timeScale(1).play();
    }
  }, [onScrollLockChange]);

  const closeMenu = useCallback(
    (options?: { restoreFocus?: boolean; instant?: boolean }) => {
      if (!isOpenRef.current) return;

      isOpenRef.current = false;
      setMobileMenuOpen(false);
      shouldRestoreFocusRef.current = options?.restoreFocus ?? false;

      const tl = menuTlRef.current;
      const panel = panelRef.current;
      const backdrop = backdropRef.current;
      const pageEl = pageContentRef?.current;

      if (options?.instant || !tl) {
        if (tl) {
          tl.pause(0);
        }
        if (panel) gsap.set(panel, { autoAlpha: 0, y: 0 });
        if (backdrop) gsap.set(backdrop, { autoAlpha: 0 });
        if (pageEl) gsap.set(pageEl, { clearProps: 'transform,opacity' });
        setAnimationWillChange(false);
        onScrollLockChange?.(false);
        return;
      }

      const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      // Close runs in ~0.50s (1.8x speed of 0.90s open) or 150ms in reduced motion
      tl.timeScale(isReduced ? 1 : 1.8).reverse();
    },
    [onScrollLockChange, pageContentRef, setAnimationWillChange],
  );

  // Close instantly if resized to desktop (>= 1024px)
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024 && isOpenRef.current) {
        closeMenu({ instant: true, restoreFocus: false });
      }
    };
    const onHashOrPop = () => {
      if (isOpenRef.current) {
        closeMenu({ restoreFocus: false });
      }
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('hashchange', onHashOrPop);
    window.addEventListener('popstate', onHashOrPop);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('hashchange', onHashOrPop);
      window.removeEventListener('popstate', onHashOrPop);
    };
  }, [closeMenu]);

  // Escape key & Tab focus trap while mobile menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu({ restoreFocus: true });
        return;
      }

      if (e.key === 'Tab') {
        const panel = panelRef.current;
        const toggleBtn = toggleBtnRef.current;
        if (!panel || !toggleBtn) return;

        const panelFocusables = Array.from(
          panel.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        const focusables = [toggleBtn, ...panelFocusables];
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (e.shiftKey) {
          if (active === first || !focusables.includes(active as HTMLElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !focusables.includes(active as HTMLElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen, closeMenu]);

  const handleDesktopLinkClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    onNavigate(id);
  };

  const handleMobileLinkTap = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setFlashingId(id);
    if (flashTimeoutRef.current !== null) window.clearTimeout(flashTimeoutRef.current);
    flashTimeoutRef.current = window.setTimeout(() => setFlashingId(null), 180);

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    closeMenu({ restoreFocus: false });

    // Scroll via Lenis once close animation is ~60% complete (~300ms of 500ms)
    if (navTimeoutRef.current !== null) window.clearTimeout(navTimeoutRef.current);
    navTimeoutRef.current = window.setTimeout(() => {
      onNavigate(id);
    }, isReduced ? 90 : 300);
  };

  // Swipe-up gesture handlers on panel (respecting internal scroll if overflowing)
  const handlePanelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isOpenRef.current || e.pointerType === 'mouse') return;
    const panel = panelRef.current;
    if (!panel) return;

    const doesOverflow = panel.scrollHeight > panel.clientHeight + 2;
    const atBottom = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 2;

    swipeStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startY: e.clientY,
      startTime: performance.now(),
      currentDelta: 0,
      canDragClose: !doesOverflow || atBottom,
    };
  };

  const handlePanelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = swipeStateRef.current;
    const panel = panelRef.current;
    if (!state.active || !panel || e.pointerId !== state.pointerId) return;

    const deltaY = e.clientY - state.startY;
    if (!state.canDragClose) {
      const atBottom = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 2;
      if (atBottom && deltaY < 0) {
        state.canDragClose = true;
        state.startY = e.clientY;
        state.startTime = performance.now();
      }
      return;
    }

    if (deltaY < 0) {
      state.currentDelta = deltaY;
      gsap.set(panel, { y: Math.max(-140, deltaY) });
    } else if (state.currentDelta !== 0) {
      state.currentDelta = 0;
      gsap.set(panel, { y: 0 });
    }
  };

  const handlePanelPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = swipeStateRef.current;
    const panel = panelRef.current;
    if (!state.active || e.pointerId !== state.pointerId) return;

    const deltaY = state.currentDelta;
    const elapsed = Math.max(16, performance.now() - state.startTime);
    const velocity = deltaY / elapsed;
    state.active = false;
    state.pointerId = null;

    if (state.canDragClose && (deltaY < -60 || (deltaY < -24 && velocity < -0.45))) {
      if (panel) gsap.set(panel, { y: 0 });
      closeMenu({ restoreFocus: false });
    } else if (panel && deltaY !== 0) {
      gsap.to(panel, { y: 0, duration: 0.3, ease: 'expo.out' });
    }
  };

  return (
    <>
      <header
        ref={headerRef}
        id="main-header"
        className={`fixed top-0 left-0 right-0 w-full z-50 border-b transition-all duration-300 bg-[#fbf9f8]/95 backdrop-blur-md ${
          scrolled || mobileMenuOpen ? 'border-[#E8E8E8]' : 'border-transparent'
        } ${hidden && !mobileMenuOpen ? '-translate-y-full' : 'translate-y-0'}`}
      >
        <div
          className={`mx-auto px-6 flex items-center justify-between gap-8 max-w-[1100px] transition-[height] duration-300 ${
            scrolled ? 'h-16' : 'h-20'
          }`}
        >
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              if (isOpenRef.current) {
                handleMobileLinkTap(e, '#home');
              } else {
                handleDesktopLinkClick(e, '#home');
              }
            }}
            className="font-sans text-[15px] font-medium tracking-tight text-[#0A0A0A] hover:text-[#F24E2B] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F24E2B] rounded-sm"
          >
            {SITE.wordmark}
          </a>

          {/* Zone 2: Minimalist Single-Line Navigation Links (Desktop >= 1024px) */}
          <nav
            aria-label="Main Navigation"
            className="hidden lg:flex items-center gap-8 text-[15px] text-[#0A0A0A]"
          >
            <a
              href="#projects"
              onClick={(e) => handleDesktopLinkClick(e, '#projects')}
              className="hover:text-[#F24E2B] transition-colors inline-flex items-baseline whitespace-nowrap shrink-0 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F24E2B] rounded-sm"
            >
              <span>Work</span>
              <span className="text-[11px] text-[#6B6B6B] font-normal ml-0.5 tabular-nums">
                ({workCount})
              </span>
            </a>
            <a
              href="#archive"
              onClick={(e) => handleDesktopLinkClick(e, '#archive')}
              className="hover:text-[#F24E2B] transition-colors inline-flex items-baseline whitespace-nowrap shrink-0 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F24E2B] rounded-sm"
            >
              <span>Archive</span>
              <span className="text-[11px] text-[#6B6B6B] font-normal ml-0.5 tabular-nums">
                ({archiveCount})
              </span>
            </a>
            <a
              href="#about"
              onClick={(e) => handleDesktopLinkClick(e, '#about')}
              className="hover:text-[#F24E2B] transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F24E2B] rounded-sm"
            >
              About
            </a>
            <a
              href="#contact"
              onClick={(e) => handleDesktopLinkClick(e, '#contact')}
              className="hover:text-[#F24E2B] transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F24E2B] rounded-sm"
            >
              Contact
            </a>
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger (< 1024px) */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#contact"
              onClick={(e) => handleDesktopLinkClick(e, '#contact')}
              className="hidden lg:inline-flex font-sans text-[15px] font-medium text-[#0A0A0A] hover:text-[#F24E2B] transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F24E2B] rounded-sm"
            >
              Get in touch
            </a>

            <button
              ref={toggleBtnRef}
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-panel"
              onClick={() => (mobileMenuOpen ? closeMenu({ restoreFocus: true }) : openMenu())}
              className="lg:hidden relative w-11 h-11 flex items-center justify-center rounded-lg border border-[#E8E8E8] bg-white/80 text-[#0A0A0A] hover:border-[#F24E2B] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F24E2B]"
            >
              {/* Brief orange border pulse on open */}
              <span
                ref={btnPulseBorderRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-lg border border-[#F24E2B] opacity-0"
              />
              {/* 3-line morphing hamburger -> X */}
              <span className="relative w-5 h-3.5 flex flex-col justify-between items-center pointer-events-none">
                <span
                  ref={lineTopRef}
                  className="block w-5 h-[1.5px] bg-current origin-center"
                />
                <span
                  ref={lineMidRef}
                  className="block w-5 h-[1.5px] bg-current origin-center"
                />
                <span
                  ref={lineBotRef}
                  className="block w-5 h-[1.5px] bg-current origin-center"
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Backdrop Overlay (< 1024px) */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={() => closeMenu({ restoreFocus: true })}
        className="lg:hidden fixed inset-0 z-40 bg-[#0A0A0A] mobile-menu-backdrop-init"
      />

      {/* Mobile Navigation Dropdown Panel (< 1024px) */}
      <div
        ref={panelRef}
        id="mobile-nav-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile Navigation"
        aria-hidden={!mobileMenuOpen}
        onPointerDown={handlePanelPointerDown}
        onPointerMove={handlePanelPointerMove}
        onPointerUp={handlePanelPointerEnd}
        onPointerCancel={handlePanelPointerEnd}
        style={{ top: scrolled ? '64px' : '80px' }}
        className="lg:hidden fixed left-0 right-0 z-40 border-b border-[#E8E8E8] bg-[#fbf9f8] px-6 pt-4 pb-6 max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain mobile-menu-panel-init"
      >
        <nav aria-label="Mobile Navigation Links" ref={navListRef} className="relative flex flex-col">
          {/* Active section orange square scroll-spy marker */}
          {markerTop !== null && (
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 bg-[#F24E2B] absolute left-0 pointer-events-none transition-transform duration-200 ease-out"
              style={{ transform: `translateY(${markerTop}px)` }}
            />
          )}

          {MOBILE_LINKS.map((item, idx) => {
            const isActive = activeSection === item.id;
            const countVal =
              item.hasCount === 'work'
                ? workCount
                : item.hasCount === 'archive'
                  ? archiveCount
                  : null;

            return (
              <div key={item.id} className="relative">
                <a
                  ref={(el) => {
                    linkRowRefs.current[idx] = el;
                  }}
                  href={item.id}
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  data-active={isActive ? 'true' : 'false'}
                  data-pressed={pressedId === item.id ? 'true' : 'false'}
                  data-flashing={flashingId === item.id ? 'true' : 'false'}
                  onPointerDown={() => setPressedId(item.id)}
                  onPointerUp={() => setPressedId(null)}
                  onPointerCancel={() => setPressedId(null)}
                  onPointerLeave={() => setPressedId(null)}
                  onClick={(e) => handleMobileLinkTap(e, item.id)}
                  className="mobile-nav-link py-3.5 text-lg font-editorial text-[#0A0A0A] flex items-center justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F24E2B]"
                >
                  <span className="mobile-nav-link-inner inline-block overflow-hidden">
                    <span
                      ref={(el) => {
                        linkTextRefs.current[idx] = el;
                      }}
                      className="inline-block"
                    >
                      {item.label}
                    </span>
                  </span>

                  {countVal !== null && (
                    <span
                      ref={(el) => {
                        countRefs.current[idx] = el;
                      }}
                      className="text-xs font-sans text-[#6B6B6B] tabular-nums"
                    >
                      ({countVal})
                    </span>
                  )}
                </a>

                {/* Hairline divider drawing left to right */}
                <div
                  ref={(el) => {
                    dividerRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                  className="h-[1px] w-full bg-[#E8E8E8]"
                />
              </div>
            );
          })}

          {/* Primary "Get in touch" pill */}
          <div ref={ctaWrapRef} className="mt-5 relative">
            <span
              ref={ctaPulseRingRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border border-[#F24E2B] opacity-0"
            />
            <a
              ref={ctaLinkRef}
              href="#contact"
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={(e) => handleMobileLinkTap(e, '#contact')}
              className="block w-full py-3 px-6 rounded-full bg-[#F24E2B] hover:bg-[#D93E1D] active:bg-[#D93E1D] text-white text-sm font-semibold text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A]"
            >
              Get in touch
            </a>
          </div>

          {/* Extras row: available socials & availability */}
          {(SITE.linkedinUrl || SITE.githubUrl || SITE.twitterUrl || SITE.availability) && (
            <div
              ref={extrasRowRef}
              className="mt-5 pt-4 border-t border-[#E8E8E8] flex items-center justify-between gap-4 text-xs text-[#6B6B6B]"
            >
              <div className="flex items-center gap-4">
                {SITE.githubUrl && (
                  <a
                    href={SITE.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    className="hover:text-[#0A0A0A] transition-colors"
                  >
                    GitHub ↗
                  </a>
                )}
                {SITE.linkedinUrl && (
                  <a
                    href={SITE.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    className="hover:text-[#0A0A0A] transition-colors"
                  >
                    LinkedIn ↗
                  </a>
                )}
                {SITE.twitterUrl && (
                  <a
                    href={SITE.twitterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    className="hover:text-[#0A0A0A] transition-colors"
                  >
                    X ↗
                  </a>
                )}
              </div>
              {SITE.availability && (
                <span className="inline-flex items-center gap-1.5 text-[#0A0A0A] font-medium whitespace-nowrap">
                  <span className="w-1.5 h-1.5 bg-emerald-600 inline-block" aria-hidden="true" />
                  <span>{SITE.availability}</span>
                </span>
              )}
            </div>
          )}
        </nav>
      </div>
    </>
  );
}
