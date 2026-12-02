import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { PROJECTS, ProjectItem, GeneratedProjectImage } from '../data/projects';

interface ProjectsSectionProps {
  selectedProject: ProjectItem | null;
  onSelectProject: (project: ProjectItem | null) => void;
}

const FILTER_TAGS = [
  'All',
  'CRM',
  'AI Automation',
  // 'Healthcare', // Hidden while Drive-Thru project is commented out
  'Subscriptions',
  'Payments',
  'Desktop app',
] as const;
type FilterTag = (typeof FILTER_TAGS)[number];

function resolveAssetUrl(assetPath: string): string {
  if (!assetPath) return '';
  if (/^https?:\/\//i.test(assetPath) || assetPath.startsWith('/')) {
    return assetPath;
  }
  return `${import.meta.env.BASE_URL}${assetPath}`;
}

function SoftImage({
  src,
  alt,
  width,
  height,
  eager = false,
  compact = false,
  className = '',
  containerClassName = '',
  fallbackLabel = 'Preview unavailable',
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  eager?: boolean;
  compact?: boolean;
  className?: string;
  containerClassName?: string;
  fallbackLabel?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setErrored(false);
  }, [src]);

  if (!src || errored) {
    return (
      <div
        className={`w-full aspect-video bg-[#E5E1DA] border border-[#E8E8E8] rounded-sm flex items-center justify-center p-6 text-center ${containerClassName}`}
      >
        <span className="text-xs font-sans text-[#6B6B6B] uppercase tracking-[0.08em]">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`w-full aspect-video bg-[#E5E1DA] overflow-hidden relative ${
        compact ? 'flex items-center justify-center p-4 sm:p-5' : ''
      } ${containerClassName}`}
    >
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        className={`${
          compact
            ? 'max-w-full max-h-full w-auto h-auto rounded-sm border border-[#E8E8E8]/80 shadow-sm'
            : 'w-full h-full'
        } object-contain transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${className}`}
      />
    </div>
  );
}

function ProjectCardPreview({
  project,
  index,
}: {
  project: ProjectItem;
  index: number;
}) {
  const isDarkVariant = index === 1 || index === 3;
  const heightClass =
    index === 1
      ? 'h-[360px] sm:h-[440px]'
      : index === 2
        ? 'h-[360px] sm:h-[430px]'
        : 'h-[340px] sm:h-[380px]';

  const coverSrc = project.coverImage
    ? resolveAssetUrl(project.coverImage.path)
    : resolveAssetUrl(project.screenshot);
  const coverAlt = project.coverImage
    ? project.coverImage.alt
    : `${project.title} preview`;

  if (coverSrc) {
    return (
      <div className="w-full rounded-sm overflow-hidden bg-[#E5E1DA] border border-[#E8E8E8] relative">
        <SoftImage
          src={coverSrc}
          alt={coverAlt}
          width={project.coverImage?.width || 1920}
          height={project.coverImage?.height || 1080}
          eager
          compact={Boolean(project.compactMedia)}
          className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
          fallbackLabel={project.title}
        />
      </div>
    );
  }

  return (
    <div
      className={`w-full ${heightClass} rounded-sm overflow-hidden border border-[#E8E8E8] relative ${
        isDarkVariant ? 'bg-[#0A0A0A]' : 'bg-[#f5f3f3]'
      }`}
    >
      <div
        className={`absolute inset-0 p-6 sm:p-8 flex items-center justify-center transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
          isDarkVariant ? 'bg-[#0A0A0A]' : 'bg-[#efeded]'
        }`}
      >
        <div
          className={`w-full h-full p-6 flex flex-col justify-between border ${
            isDarkVariant
              ? 'bg-neutral-950 border-white/15 text-white'
              : 'bg-white border-[#E8E8E8] text-[#0A0A0A]'
          }`}
        >
          <div className="flex justify-between items-center gap-3">
            <span
              className={`font-sans text-[11px] tracking-[0.1em] uppercase ${
                isDarkVariant ? 'text-neutral-400' : 'text-[#6B6B6B]'
              }`}
            >
              0{index + 1} · {project.tags[0]}
            </span>
            {project.year && (
              <span
                className={`font-sans text-[11px] tracking-[0.08em] uppercase tabular-nums ${
                  isDarkVariant ? 'text-neutral-400' : 'text-[#6B6B6B]'
                }`}
              >
                {project.year}
              </span>
            )}
          </div>

          <div className="my-auto space-y-3">
            <div
              className={`font-editorial text-2xl sm:text-[26px] leading-snug font-normal ${
                isDarkVariant ? 'text-white' : 'text-[#0A0A0A]'
              }`}
            >
              {project.title}
            </div>
            <p
              className={`text-xs sm:text-sm leading-relaxed line-clamp-3 ${
                isDarkVariant ? 'text-neutral-300' : 'text-[#6B6B6B]'
              }`}
            >
              {project.summary}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-current/10">
            <span
              className={`text-xs font-sans truncate ${
                isDarkVariant ? 'text-neutral-400' : 'text-[#6B6B6B]'
              }`}
            >
              {project.stack.slice(0, 3).join(' · ')}
            </span>
            <span className="text-xs font-medium text-[#F24E2B] whitespace-nowrap shrink-0">
              Case study ↗
            </span>
          </div>
        </div>
      </div>

      {index === 1 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-16 h-16 rounded-full bg-[#F24E2B] text-white flex items-center justify-center font-sans text-xs font-semibold tracking-wider uppercase">
            View ↗
          </div>
        </div>
      )}
    </div>
  );
}

function ImageLightbox({
  images,
  activeIndex,
  onClose,
  onChangeIndex,
}: {
  images: GeneratedProjectImage[];
  activeIndex: number;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const total = images.length;
  const activeImage = images[activeIndex];

  const handlePrev = useCallback(() => {
    onChangeIndex((activeIndex - 1 + total) % total);
  }, [activeIndex, onChangeIndex, total]);

  const handleNext = useCallback(() => {
    onChangeIndex((activeIndex + 1) % total);
  }, [activeIndex, onChangeIndex, total]);

  useEffect(() => {
    closeBtnRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === 'ArrowLeft' && total > 1) {
        e.preventDefault();
        handlePrev();
        return;
      }
      if (e.key === 'ArrowRight' && total > 1) {
        e.preventDefault();
        handleNext();
        return;
      }
      if (e.key === 'Tab') {
        const container = containerRef.current;
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
          ),
        );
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

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [handleNext, handlePrev, onClose, total]);

  if (!activeImage) return null;

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Image lightbox: ${activeImage.caption}`}
      data-lenis-prevent
      onClick={onClose}
      className="fixed inset-0 z-[1100] bg-[#0A0A0A]/92 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-8 transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center justify-between gap-4 text-white max-w-6xl w-full mx-auto"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-xs font-sans text-neutral-400 tabular-nums shrink-0">
            {activeIndex + 1} / {total}
          </span>
          <span className="text-sm font-sans text-white truncate">
            {activeImage.caption}
          </span>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          aria-label="Close lightbox"
          onClick={onClose}
          className="w-10 h-10 rounded-full border border-white/25 bg-white/10 text-white flex items-center justify-center hover:border-[#F24E2B] hover:bg-[#F24E2B] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F24E2B]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex-1 flex items-center justify-center gap-2 sm:gap-5 max-w-6xl w-full mx-auto my-4 min-h-0"
      >
        {total > 1 && (
          <button
            type="button"
            aria-label="Previous screenshot"
            onClick={handlePrev}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-white/25 bg-white/10 text-white flex items-center justify-center hover:border-[#F24E2B] hover:bg-[#F24E2B] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F24E2B]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div className="relative flex-1 flex items-center justify-center max-h-[75vh] min-w-0">
          <img
            src={resolveAssetUrl(activeImage.path)}
            alt={activeImage.alt}
            width={activeImage.width}
            height={activeImage.height}
            className="max-h-[75vh] w-auto max-w-full object-contain rounded-sm border border-white/15 bg-[#E5E1DA] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
          />
        </div>

        {total > 1 && (
          <button
            type="button"
            aria-label="Next screenshot"
            onClick={handleNext}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-white/25 bg-white/10 text-white flex items-center justify-center hover:border-[#F24E2B] hover:bg-[#F24E2B] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F24E2B]"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className="text-center text-xs font-sans text-neutral-400"
      >
        Use arrow keys to navigate · Press Esc to close
      </div>
    </div>
  );
}

export function ProjectsSection({
  selectedProject,
  onSelectProject,
}: ProjectsSectionProps) {
  const [activeTag, setActiveTag] = useState<FilterTag>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const modalBodyRef = useRef<HTMLDivElement | null>(null);
  const lastImageTriggerRef = useRef<HTMLButtonElement | null>(null);

  const filteredProjects =
    activeTag === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) =>
          p.tags.some((t) => t.toLowerCase() === activeTag.toLowerCase()),
        );

  useEffect(() => {
    setLightboxIndex(null);
    modalBodyRef.current?.scrollTo({ top: 0 });
  }, [selectedProject?.slug]);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxIndex === null) {
        onSelectProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject, lightboxIndex, onSelectProject]);

  const handleCloseLightbox = () => {
    setLightboxIndex(null);
    window.setTimeout(() => {
      lastImageTriggerRef.current?.focus({ preventScroll: true });
    }, 0);
  };

  const selectedImages = selectedProject?.images ?? [];
  const selectedCover = selectedProject?.coverImage ?? null;
  const selectedGallery =
    selectedProject?.galleryMode === 'all'
      ? selectedImages
      : selectedCover
        ? selectedImages.filter((img) => img.path !== selectedCover.path)
        : selectedImages;

  const currentProjectIndex = selectedProject
    ? PROJECTS.findIndex((p) => p.slug === selectedProject.slug)
    : -1;
  const nextProject =
    currentProjectIndex >= 0
      ? PROJECTS[(currentProjectIndex + 1) % PROJECTS.length]
      : null;

  return (
    <section id="projects" className="w-full py-24 relative z-20 bg-[#fbf9f8]">
      <div className="max-w-[1100px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-[#E8E8E8]">
          <div>
            <span className="text-[11px] uppercase tracking-[0.1em] font-medium text-[#6B6B6B] font-sans block mb-2">
              02. Selected Work
            </span>
            <h2 className="font-editorial text-[28px] sm:text-[36px] lg:text-5xl font-normal text-[#0A0A0A] tracking-[-0.01em] tabular-nums">
              Selected Work ({filteredProjects.length})
            </h2>
          </div>

          <p className="text-sm text-[#6B6B6B] max-w-xs mt-4 md:mt-0 font-sans leading-relaxed">
            Production web and desktop applications spanning AI-assisted CRM,
            subscriptions, ticketing and desktop productivity tools.
          </p>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-12">
          <div
            role="tablist"
            aria-label="Filter projects by domain"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FILTER_TAGS.map((tag) => {
              const active = activeTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTag(tag)}
                  className={`px-4 py-2 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                      : 'bg-white text-[#6B6B6B] border-[#E8E8E8] hover:text-[#0A0A0A] hover:border-[#0A0A0A]'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Staggered 2-Column Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14 items-start">
          {filteredProjects.map((project, index) => {
            const isOffsetColumn = index % 2 === 1;
            return (
              <article
                key={project.slug}
                onClick={() => onSelectProject(project)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProject(project);
                  }
                }}
                aria-label={`Inspect ${project.title} case study`}
                className={`flex flex-col gap-4 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F24E2B] ${
                  isOffsetColumn ? 'md:mt-16' : ''
                }`}
              >
                <ProjectCardPreview project={project} index={index} />

                <div className="flex items-baseline justify-between gap-4 mt-2">
                  <h3 className="font-editorial text-2xl font-normal text-[#0A0A0A] group-hover:text-[#F24E2B] group-hover:underline underline-offset-8 transition-all">
                    {project.title}
                  </h3>
                  {project.year && (
                    <span className="text-xs sm:text-sm font-sans text-[#6B6B6B] tracking-tight tabular-nums whitespace-nowrap shrink-0">
                      {project.year}
                    </span>
                  )}
                </div>

                {/* Clean unboxed typographic metadata */}
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-[#6B6B6B] font-sans">
                  {project.confidential && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full border border-[#E8E8E8] bg-white text-[11px] font-medium text-[#6B6B6B]">
                      Confidential
                    </span>
                  )}
                  <span>{project.tags.join(' · ')}</span>
                  <span aria-hidden="true">/</span>
                  <span>{project.stack.join(' · ')}</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Case Study Modal (Portaled above all sections) */}
      {selectedProject &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
            data-lenis-prevent
            onClick={() => onSelectProject(null)}
            className="fixed inset-0 z-[1000] bg-[#0A0A0A]/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[90dvh] flex flex-col bg-[#fbf9f8] text-[#0A0A0A] border border-[#E8E8E8] rounded-sm overflow-hidden my-auto"
            >
              <div className="flex items-start justify-between gap-6 px-6 sm:px-10 pt-7 pb-5 border-b border-[#E8E8E8] shrink-0">
                <div>
                  <div className="text-[11px] font-sans text-[#6B6B6B] uppercase tracking-[0.1em] mb-2 tabular-nums">
                    {selectedProject.role}
                    {selectedProject.client ? ` · ${selectedProject.client}` : ''}
                    {selectedProject.year ? ` · ${selectedProject.year}` : ''}
                  </div>
                  <h3
                    id="case-study-title"
                    className="font-editorial text-2xl sm:text-4xl font-normal text-[#0A0A0A]"
                  >
                    {selectedProject.title}
                  </h3>
                </div>

                <button
                  type="button"
                  aria-label="Close case study modal"
                  onClick={() => onSelectProject(null)}
                  className="w-10 h-10 rounded-full border border-[#E8E8E8] bg-white flex items-center justify-center text-[#0A0A0A] hover:border-[#F24E2B] hover:text-[#F24E2B] transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                ref={modalBodyRef}
                data-lenis-prevent
                className="px-6 sm:px-10 py-7 space-y-8 flex-1 min-h-0 overflow-y-auto overscroll-contain"
              >
              {/* Cover Image at top of detail view */}
              {selectedCover && (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      lastImageTriggerRef.current = e.currentTarget;
                      const idx = selectedImages.findIndex(
                        (img) => img.path === selectedCover.path,
                      );
                      setLightboxIndex(idx >= 0 ? idx : 0);
                    }}
                    aria-label={`Open ${selectedCover.caption} in lightbox`}
                    className="group block w-full text-left rounded-sm overflow-hidden border border-[#E8E8E8] bg-[#E5E1DA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F24E2B]"
                  >
                    <SoftImage
                      src={resolveAssetUrl(selectedCover.path)}
                      alt={selectedCover.alt}
                      width={selectedCover.width}
                      height={selectedCover.height}
                      eager
                      compact={Boolean(selectedProject.compactMedia)}
                      className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
                      fallbackLabel={selectedProject.title}
                    />
                  </button>
                  <div className="flex items-center justify-between text-xs font-sans text-[#6B6B6B]">
                    <span>{selectedCover.caption}</span>
                    <span>Click to expand ↗</span>
                  </div>
                </div>
              )}

              <p className="text-base sm:text-lg text-[#0A0A0A] leading-relaxed">
                {selectedProject.summary}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-[11px] font-sans uppercase tracking-[0.1em] text-[#6B6B6B] mb-2">
                    Challenge
                  </h4>
                  <p className="text-sm text-[#6B6B6B] leading-relaxed">
                    {selectedProject.challenge}
                  </p>
                </div>
                <div>
                  <h4 className="text-[11px] font-sans uppercase tracking-[0.1em] text-[#6B6B6B] mb-2">
                    Solution
                  </h4>
                  {Array.isArray(selectedProject.solution) ? (
                    <ul className="space-y-2.5 text-sm text-[#6B6B6B] leading-relaxed">
                      {selectedProject.solution.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="text-[#F24E2B] font-editorial mt-0.5">
                            —
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-[#6B6B6B] leading-relaxed">
                      {selectedProject.solution}
                    </p>
                  )}
                </div>
              </div>

              {/* Project Detail Gallery (remaining screenshots) */}
              {selectedGallery.length > 0 && (
                <div className="space-y-4 pt-2">
                  <h4 className="text-[11px] font-sans uppercase tracking-[0.1em] text-[#6B6B6B]">
                    Screenshots ({selectedGallery.length})
                  </h4>
                  <div
                    className={
                      selectedProject.compactMedia
                        ? selectedGallery.length >= 3
                          ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
                          : 'grid grid-cols-1 gap-4 max-w-md mx-auto'
                        : 'grid grid-cols-1 sm:grid-cols-2 gap-4'
                    }
                  >
                    {selectedGallery.map((img) => {
                      const fullIndex = selectedImages.findIndex(
                        (item) => item.path === img.path,
                      );
                      return (
                        <figure key={img.path} className="space-y-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              lastImageTriggerRef.current = e.currentTarget;
                              setLightboxIndex(fullIndex >= 0 ? fullIndex : 0);
                            }}
                            aria-label={`Open ${img.caption} in lightbox`}
                            className="group block w-full text-left rounded-sm overflow-hidden border border-[#E8E8E8] bg-[#E5E1DA] hover:border-[#F24E2B] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F24E2B]"
                          >
                            <SoftImage
                              src={resolveAssetUrl(img.path)}
                              alt={img.alt}
                              width={img.width}
                              height={img.height}
                              eager={false}
                              compact={Boolean(selectedProject.compactMedia)}
                              className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                              fallbackLabel={img.caption}
                            />
                          </button>
                          <figcaption className="text-xs font-sans text-[#6B6B6B]">
                            {img.caption}
                          </figcaption>
                        </figure>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Qualitative Outcomes */}
              <div className="p-5 bg-white border border-[#E8E8E8] rounded-sm">
                <h4 className="text-[11px] font-sans uppercase tracking-[0.1em] text-[#6B6B6B] mb-3">
                  Outcomes
                </h4>
                <ul className="space-y-2 text-sm text-[#0A0A0A]">
                  {selectedProject.results.map((result) => (
                    <li key={result} className="flex items-start gap-2.5">
                      <span className="text-[#F24E2B] font-editorial mt-0.5">—</span>
                      <span>{result}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#E8E8E8] flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs font-sans text-[#6B6B6B]">
                  {selectedProject.stack.join(' · ')}
                </div>

                {selectedProject.confidential ? (
                  <span className="text-xs font-sans text-[#6B6B6B]">
                    {selectedProject.confidentialNote ||
                      "Confidential project. Production access and links can't be shared."}
                  </span>
                ) : (
                  (Boolean(selectedProject.links?.some((link) => Boolean(link.url))) ||
                    selectedProject.liveUrl ||
                    selectedProject.githubUrl) && (
                    <div className="flex flex-wrap items-start gap-3">
                      {selectedProject.links && selectedProject.links.length > 0 ? (
                        selectedProject.links
                          .filter((link) => Boolean(link.url))
                          .map((link, linkIdx) => (
                            <div
                              key={`${link.label}-${link.url}`}
                              className="flex flex-col items-start gap-1.5"
                            >
                              <a
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold transition-colors ${
                                  linkIdx === 0
                                    ? 'bg-[#F24E2B] text-white hover:bg-[#D93E1D]'
                                    : 'border border-[#0A0A0A] bg-white text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white'
                                }`}
                              >
                                <span>{link.label}</span>
                              </a>
                              {link.note && (
                                <span className="text-[11px] font-sans text-[#6B6B6B] leading-relaxed">
                                  {link.note}
                                </span>
                              )}
                              {link.helperNote && (
                                <p className="text-[11px] font-sans text-[#6B6B6B] leading-relaxed max-w-sm">
                                  <span className="font-medium text-[#0A0A0A]">
                                    Installing:
                                  </span>{' '}
                                  {link.helperNote}
                                </p>
                              )}
                            </div>
                          ))
                      ) : (
                        <>
                          {selectedProject.liveUrl && (
                            <div className="flex items-center gap-2.5">
                              <a
                                href={selectedProject.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#F24E2B] text-white text-xs font-semibold hover:bg-[#D93E1D] transition-colors"
                              >
                                <span>
                                  {selectedProject.requiresLogin
                                    ? 'Live app'
                                    : 'Visit Live Site'}
                                </span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </a>
                              {selectedProject.requiresLogin &&
                                selectedProject.liveNote && (
                                  <span className="text-[11px] font-sans text-[#6B6B6B]">
                                    {selectedProject.liveNote}
                                  </span>
                                )}
                            </div>
                          )}
                        </>
                      )}

                      {selectedProject.githubUrl && (
                        <a
                          href={selectedProject.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0A0A0A] text-white text-xs font-semibold hover:bg-neutral-800 transition-colors"
                        >
                          <span>Source Code</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  )
                )}
              </div>

              {nextProject && (
                <div className="pt-5 border-t border-[#E8E8E8] flex items-center justify-between gap-4">
                  <span className="text-[11px] font-sans uppercase tracking-[0.1em] text-[#6B6B6B]">
                    Next project
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectProject(nextProject)}
                    className="inline-flex items-center gap-2 font-editorial text-lg sm:text-xl text-[#0A0A0A] hover:text-[#F24E2B] transition-colors text-right"
                  >
                    <span>{nextProject.title}</span>
                    <span className="text-base leading-none">→</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body,
      )}

      {/* Full-Screen Gallery Lightbox (Portaled above modal) */}
      {selectedProject &&
        lightboxIndex !== null &&
        selectedImages.length > 0 &&
        typeof document !== 'undefined' &&
        createPortal(
          <ImageLightbox
            images={selectedImages}
            activeIndex={lightboxIndex}
            onClose={handleCloseLightbox}
            onChangeIndex={setLightboxIndex}
          />,
          document.body,
        )}
    </section>
  );
}
