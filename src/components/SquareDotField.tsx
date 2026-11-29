import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface SquareDotFieldProps {
  heroRef: React.RefObject<HTMLElement | null>;
  headlineRef: React.RefObject<HTMLHeadingElement | null>;
  revealed: boolean;
}

interface Dot {
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  dx: number;
  dy: number;
  phase: number;
}

interface Ripple {
  x: number;
  y: number;
  startTime: number;
  maxRadius: number;
}

interface TrailPoint {
  x: number;
  y: number;
  t: number;
}

const DOT_FIELD_CONFIG = {
  spacing: 28,
  baseSize: 2,
  maxSize: 9,
  proximityRadius: 160,
  repulsionForce: 10,
  trailDecay: 600,
  rippleSpeed: 900,
  rippleMaxRadius: 360,
  idleWaveSpeed: 0.0018,
  idleWaveAmplitude: 1.5,
  headlineMargin: 24,
  baseColor: { r: 10, g: 10, b: 10, a: 0.08 },
  accentColor: { r: 242, g: 78, b: 43, a: 0.95 },
};

export function SquareDotField({ heroRef, headlineRef, revealed }: SquareDotFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const satelliteRef = useRef<HTMLDivElement | null>(null);
  const [coordsText, setCoordsText] = useState('X 0000 / Y 0000');

  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    const canvasWrap = wrapRef.current;
    if (!hero || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const offscreen = document.createElement('canvas');
    const offCtx = offscreen.getContext('2d');

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isVisible = true;
    let dots: Dot[] = [];
    const ripples: Ripple[] = [];
    const trail: TrailPoint[] = [];
    const mouse = { x: -9999, y: -9999, active: false, clientX: 0, clientY: 0 };
    const satPos = { x: -9999, y: -9999 };
    let titleRect: { left: number; top: number; right: number; bottom: number } | null = null;
    let rafId = 0;

    function updateTitleBounds() {
      const heroTitle = headlineRef.current;
      if (!heroTitle || !hero) {
        titleRect = null;
        return;
      }
      const heroBox = hero.getBoundingClientRect();
      const h1Box = heroTitle.getBoundingClientRect();
      titleRect = {
        left: h1Box.left - heroBox.left - DOT_FIELD_CONFIG.headlineMargin,
        top: h1Box.top - heroBox.top - DOT_FIELD_CONFIG.headlineMargin,
        right: h1Box.right - heroBox.left + DOT_FIELD_CONFIG.headlineMargin,
        bottom: h1Box.bottom - heroBox.top + DOT_FIELD_CONFIG.headlineMargin,
      };
    }

    function renderStaticCache() {
      if (!offCtx) return;
      offCtx.clearRect(0, 0, width, height);
      const { r, g, b, a } = DOT_FIELD_CONFIG.baseColor;
      offCtx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a})`;
      const s = DOT_FIELD_CONFIG.baseSize;
      const half = s / 2;
      for (let i = 0; i < dots.length; i++) {
        offCtx.fillRect(dots[i].ox - half, dots[i].oy - half, s, s);
      }
    }

    function resize() {
      if (!hero || !canvas || !ctx) return;
      const rect = hero.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);

      offscreen.width = Math.floor(width * dpr);
      offscreen.height = Math.floor(height * dpr);
      if (offCtx) {
        offCtx.setTransform(1, 0, 0, 1, 0, 0);
        offCtx.scale(dpr, dpr);
      }

      const cols = Math.ceil(width / DOT_FIELD_CONFIG.spacing) + 1;
      const rows = Math.ceil(height / DOT_FIELD_CONFIG.spacing) + 1;

      dots = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          dots.push({
            ox: c * DOT_FIELD_CONFIG.spacing,
            oy: r * DOT_FIELD_CONFIG.spacing,
            vx: 0,
            vy: 0,
            dx: 0,
            dy: 0,
            phase: (c * 0.35 + r * 0.45) % (Math.PI * 2),
          });
        }
      }

      renderStaticCache();
      updateTitleBounds();
    }

    const onMouseMove = (e: MouseEvent) => {
      const rect = hero.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.clientX = e.clientX;
      mouse.clientY = e.clientY;
      mouse.active = true;

      const cx = String(Math.max(0, Math.floor(mouse.x))).padStart(4, '0');
      const cy = String(Math.max(0, Math.floor(mouse.y))).padStart(4, '0');
      setCoordsText(`X ${cx} / Y ${cy}`);

      if (!isReduced) {
        trail.push({ x: mouse.x, y: mouse.y, t: performance.now() });
        if (trail.length > 25) trail.shift();
      }
    };

    const onMouseLeave = () => {
      mouse.active = false;
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const onClick = (e: MouseEvent) => {
      if (isReduced) return;
      const rect = hero.getBoundingClientRect();
      ripples.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        startTime: performance.now(),
        maxRadius: DOT_FIELD_CONFIG.rippleMaxRadius,
      });
    };

    let resizeTimeout: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(resize, 120);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    obs.observe(hero);

    function render(now: number) {
      if (!ctx) return;
      const satellite = satelliteRef.current;
      if (satellite && mouse.active && !isReduced) {
        if (satPos.x < -1000) {
          satPos.x = mouse.clientX + 14;
          satPos.y = mouse.clientY + 14;
        } else {
          satPos.x += (mouse.clientX + 14 - satPos.x) * 0.08;
          satPos.y += (mouse.clientY + 14 - satPos.y) * 0.08;
        }
        satellite.style.transform = `translate3d(${satPos.x}px, ${satPos.y}px, 0)`;
      }

      ctx.clearRect(0, 0, width, height);

      if (isReduced) {
        ctx.drawImage(offscreen, 0, 0, width, height);
        return;
      }

      const ripDur = DOT_FIELD_CONFIG.rippleSpeed;
      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].startTime > ripDur) {
          ripples.splice(i, 1);
        }
      }

      const trailDur = DOT_FIELD_CONFIG.trailDecay;
      for (let i = trail.length - 1; i >= 0; i--) {
        if (now - trail[i].t > trailDur) {
          trail.splice(i, 1);
        }
      }

      const bCol = DOT_FIELD_CONFIG.baseColor;
      const aCol = DOT_FIELD_CONFIG.accentColor;
      const proxRad = DOT_FIELD_CONFIG.proximityRadius;
      const maxS = DOT_FIELD_CONFIG.maxSize;
      const baseS = DOT_FIELD_CONFIG.baseSize;
      const waveTime = now * DOT_FIELD_CONFIG.idleWaveSpeed;

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        const px = dot.ox + dot.dx;
        const py = dot.oy + dot.dy;

        let influence = 0;

        if (mouse.active) {
          const mdx = px - mouse.x;
          const mdy = py - mouse.y;
          const dist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (dist < proxRad) {
            influence = 1 - dist / proxRad;
            influence = influence * influence;

            if (dist > 0.001) {
              const force = (1 - dist / proxRad) * DOT_FIELD_CONFIG.repulsionForce;
              dot.vx += (mdx / dist) * force * 0.25;
              dot.vy += (mdy / dist) * force * 0.25;
            }
          }
        }

        dot.vx += -dot.dx * 0.08;
        dot.vy += -dot.dy * 0.08;
        dot.vx *= 0.78;
        dot.vy *= 0.78;
        dot.dx += dot.vx;
        dot.dy += dot.vy;

        for (let t = 0; t < trail.length; t++) {
          const tr = trail[t];
          const tAge = (now - tr.t) / trailDur;
          const trdx = px - tr.x;
          const trdy = py - tr.y;
          const trDist = Math.sqrt(trdx * trdx + trdy * trdy);
          if (trDist < 70) {
            const trInf = (1 - trDist / 70) * (1 - tAge) * 0.7;
            if (trInf > influence) influence = trInf;
          }
        }

        for (let r = 0; r < ripples.length; r++) {
          const rip = ripples[r];
          const progress = (now - rip.startTime) / ripDur;
          const currentR = progress * rip.maxRadius;
          const rdx = px - rip.x;
          const rdy = py - rip.y;
          const ripDist = Math.sqrt(rdx * rdx + rdy * rdy);
          const diff = Math.abs(ripDist - currentR);
          if (diff < 32) {
            const ripWaveInf = (1 - diff / 32) * (1 - progress);
            if (ripWaveInf > influence) influence = Math.min(1, influence + ripWaveInf);
          }
        }

        let alphaMod = 1;
        let scaleMod = 1;
        if (
          titleRect &&
          px >= titleRect.left &&
          px <= titleRect.right &&
          py >= titleRect.top &&
          py <= titleRect.bottom
        ) {
          alphaMod = 0.35;
          scaleMod = 0.65;
        }

        const idleFactor = Math.sin(waveTime + dot.phase) * DOT_FIELD_CONFIG.idleWaveAmplitude;
        const size = Math.max(
          1,
          (baseS + influence * (maxS - baseS) + idleFactor * 0.4) * scaleMod,
        );
        const cr = Math.round(bCol.r + influence * (aCol.r - bCol.r));
        const cg = Math.round(bCol.g + influence * (aCol.g - bCol.g));
        const cb = Math.round(bCol.b + influence * (aCol.b - bCol.b));
        const ca = Math.min(
          1,
          (bCol.a + influence * (aCol.a - bCol.a) + (idleFactor > 0 ? idleFactor * 0.015 : 0)) *
            alphaMod,
        );

        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${ca.toFixed(3)})`;
        ctx.fillRect(px - size / 2, py - size / 2, size, size);
      }
    }

    function loop(now: number) {
      if (isVisible) {
        render(now);
      }
      rafId = requestAnimationFrame(loop);
    }

    hero.addEventListener('mousemove', onMouseMove);
    hero.addEventListener('mouseleave', onMouseLeave);
    hero.addEventListener('click', onClick);
    window.addEventListener('resize', onResize);

    resize();
    rafId = requestAnimationFrame(loop);

    let scrollCtx: gsap.Context | null = null;
    if (!isReduced && canvasWrap) {
      scrollCtx = gsap.context(() => {
        gsap.to(canvasWrap, {
          opacity: 0.15,
          y: -30,
          ease: 'none',
          scrollTrigger: {
            trigger: '#home',
            start: 'top top',
            end: 'bottom 40%',
            scrub: true,
          },
        });
      });
    }

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimeout);
      obs.disconnect();
      hero.removeEventListener('mousemove', onMouseMove);
      hero.removeEventListener('mouseleave', onMouseLeave);
      hero.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      scrollCtx?.revert();
    };
  }, [heroRef, headlineRef]);

  return (
    <>
      <div
        ref={wrapRef}
        id="hero-canvas-wrap"
        className="absolute inset-0 pointer-events-none z-10 overflow-hidden transition-opacity duration-1000 ease-out"
        style={{
          maskImage:
            'radial-gradient(ellipse 90% 80% at 50% 45%, black 40%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 90% 80% at 50% 45%, black 40%, transparent 100%)',
          opacity: revealed ? 1 : 0,
        }}
      >
        <canvas ref={canvasRef} id="hero-dot-canvas" className="w-full h-full block" />
      </div>

      {/* Ambient Geometric Accents & Coordinate Readout */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden select-none"
      >
        <div className="absolute top-28 left-8 sm:left-12 text-[#0A0A0A]/25 font-mono text-xs">+</div>
        <div className="absolute top-36 right-10 sm:right-16 text-[#F24E2B]/40 font-mono text-xs">+</div>
        <div className="absolute bottom-32 left-1/3 text-[#0A0A0A]/20 font-mono text-xs">+</div>
        <div className="absolute top-44 right-1/4 w-3.5 h-3.5 border border-[#0A0A0A]/20 hidden sm:block" />
        <div className="absolute bottom-24 right-12 w-5 h-5 border border-[#F24E2B]/30 hidden sm:block" />
        <div className="absolute top-1/2 left-6 w-2.5 h-2.5 border border-[#0A0A0A]/25 hidden sm:block" />

        {/* Live Coordinate Readout (Desktop) */}
        <div
          id="hero-coords"
          className="absolute bottom-6 left-8 hidden lg:flex items-center gap-2 font-mono text-[10px] tracking-widest text-[#6B6B6B]/80 uppercase select-none tabular-nums"
        >
          <span className="w-1.5 h-1.5 bg-[#F24E2B] inline-block" />
          <span>{coordsText}</span>
        </div>
      </div>

      {/* Orbital Square Cursor Follower */}
      <div
        ref={satelliteRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-[5px] h-[5px] bg-[#F24E2B] pointer-events-none z-[10000] hidden md:block will-change-transform"
        style={{ transform: 'translate3d(-9999px, -9999px, 0)' }}
      />
    </>
  );
}
