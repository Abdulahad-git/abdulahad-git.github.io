import { useEffect, useState } from 'react';
import { X, ArrowUpRight } from 'lucide-react';
import { PROJECTS, ProjectItem } from '../data/projects';

interface ProjectsSectionProps {
  selectedProject: ProjectItem | null;
  onSelectProject: (project: ProjectItem | null) => void;
}

const FILTER_TAGS = ['All', 'Subscriptions', 'Payments', 'Business app', 'Desktop app'] as const;
type FilterTag = (typeof FILTER_TAGS)[number];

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

  if (project.screenshot) {
    return (
      <div
        className={`w-full ${heightClass} overflow-hidden bg-[#f5f3f3] border border-[#E8E8E8] relative`}
      >
        <img
          src={project.screenshot}
          alt={`${project.title} preview`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className={`w-full ${heightClass} overflow-hidden border border-[#E8E8E8] relative ${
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
            <span
              className={`font-sans text-[11px] tracking-[0.08em] uppercase tabular-nums ${
                isDarkVariant ? 'text-neutral-400' : 'text-[#6B6B6B]'
              }`}
            >
              {project.year}
            </span>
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

export function ProjectsSection({ selectedProject, onSelectProject }: ProjectsSectionProps) {
  const [activeTag, setActiveTag] = useState<FilterTag>('All');

  const filteredProjects =
    activeTag === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.tags.includes(activeTag));

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSelectProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject, onSelectProject]);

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
            Production web and desktop applications spanning subscriptions,
            ticketing, retail billing and activity monitoring.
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
                  <span className="text-xs sm:text-sm font-sans text-[#6B6B6B] tracking-tight tabular-nums whitespace-nowrap shrink-0">
                    {project.year}
                  </span>
                </div>

                {/* Clean unboxed typographic metadata */}
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B6B6B] font-sans">
                  <span>{project.tags.join(' · ')}</span>
                  <span aria-hidden="true">/</span>
                  <span>{project.stack.join(' · ')}</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Case Study Lightbox Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          onClick={() => onSelectProject(null)}
          className="fixed inset-0 z-[100] bg-[#0A0A0A]/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-[#fbf9f8] text-[#0A0A0A] border border-[#E8E8E8] overflow-hidden my-auto"
          >
            <div className="flex items-start justify-between gap-6 px-6 sm:px-10 pt-8 pb-6 border-b border-[#E8E8E8]">
              <div>
                <div className="text-[11px] font-sans text-[#6B6B6B] uppercase tracking-[0.1em] mb-2 tabular-nums">
                  {selectedProject.role} · {selectedProject.year}
                </div>
                <h3
                  id="case-study-title"
                  className="font-editorial text-3xl sm:text-4xl font-normal text-[#0A0A0A]"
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

            <div className="px-6 sm:px-10 py-8 space-y-8 max-h-[75vh] overflow-y-auto">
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
                  <p className="text-sm text-[#6B6B6B] leading-relaxed">
                    {selectedProject.solution}
                  </p>
                </div>
              </div>

              {/* Qualitative Outcomes */}
              <div className="p-5 bg-white border border-[#E8E8E8]">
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

                {(selectedProject.liveUrl || selectedProject.githubUrl) && (
                  <div className="flex flex-wrap items-center gap-3">
                    {selectedProject.liveUrl && (
                      <a
                        href={selectedProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#F24E2B] text-white text-xs font-semibold hover:bg-[#D93E1D] transition-colors"
                      >
                        <span>Visit Live Site</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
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
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
