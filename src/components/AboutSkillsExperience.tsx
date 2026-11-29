import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SITE } from '../data/site';
import { PROJECTS, ProjectItem } from '../data/projects';
import { SKILL_GROUPS } from '../data/skills';
import { EDUCATION, EXPERIENCE } from '../data/experience';
import { PROCESS_STEPS } from '../data/process';
import { TESTIMONIALS } from '../data/testimonials';

interface AboutSkillsExperienceProps {
  onOpenProject: (project: ProjectItem) => void;
}

export function AboutSkillsExperience({ onOpenProject }: AboutSkillsExperienceProps) {
  const [portraitError, setPortraitError] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState<string>('React.js');
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [quoteVisible, setQuoteVisible] = useState(true);

  const changeTestimonial = (nextIdx: number) => {
    setQuoteVisible(false);
    setTimeout(() => {
      setTestimonialIdx(nextIdx);
      setQuoteVisible(true);
    }, 180);
  };

  // Find featured projects matching the selected skill name
  const normalizedSkill = selectedSkill.toLowerCase().split('(')[0].trim();
  const matchingProjects = PROJECTS.filter((project) =>
    project.stack.some((s) => s.toLowerCase().includes(normalizedSkill)),
  );

  return (
    <>
      {/* 03 / ABOUT */}
      <section id="about" className="w-full relative z-20 bg-[#fbf9f8] border-t border-[#E8E8E8]">
        <div className="max-w-[1100px] mx-auto px-6 py-24">
          <span className="text-[11px] uppercase tracking-[0.1em] font-medium text-[#6B6B6B] font-sans block mb-10">
            03. About
          </span>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Circular B&W Editorial Portrait with Offset Orange Asterisk Ornament */}
            <div className="md:col-span-5 relative flex justify-center md:justify-start">
              <div className="relative w-64 h-64 sm:w-80 sm:h-80">
                <div
                  aria-hidden="true"
                  className="absolute -top-3 -left-3 text-[#F24E2B] font-editorial text-5xl leading-none select-none z-10"
                >
                  *
                </div>

                <div className="relative w-full h-full rounded-full overflow-hidden bg-[#efeded] border border-[#E8E8E8]">
                  {!portraitError ? (
                    <img
                      src={`${import.meta.env.BASE_URL}assets/aistudio/file_0000000082a88211b5fbca03822fc511_f44e1f52.png`}
                      alt={`Portrait of ${SITE.name}, ${SITE.role}`}
                      referrerPolicy="no-referrer"
                      onError={() => setPortraitError(true)}
                      className="w-full h-full object-cover object-center grayscale-filter"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 bg-[#efeded]">
                      <span className="font-editorial text-4xl text-[#0A0A0A] italic mb-2">
                        AA
                      </span>
                      <span className="font-sans text-[11px] tracking-[0.1em] text-[#6B6B6B] uppercase">
                        {SITE.name}
                      </span>
                    </div>
                  )}
                </div>

                {/* Rotating Circular Stamp Badge */}
                {SITE.availability && (
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-3 -right-3 w-24 h-24 rounded-full bg-[#fbf9f8] border border-[#E8E8E8] flex items-center justify-center pointer-events-none"
                  >
                    <svg
                      className="w-20 h-20 text-[#0A0A0A] animate-slow-spin"
                      viewBox="0 0 100 100"
                    >
                      <defs>
                        <path
                          d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
                          id="about-badge-circle"
                        />
                      </defs>
                      <text className="font-sans text-[8.2px] font-semibold uppercase tracking-[0.18em] fill-current">
                        <textPath href="#about-badge-circle">
                          AVAILABLE FOR WORK • AVAILABLE FOR WORK •{' '}
                        </textPath>
                      </text>
                    </svg>
                    <span className="absolute w-2 h-2 rounded-full bg-[#F24E2B]" />
                  </div>
                )}
              </div>
            </div>

            {/* Bio & Facts */}
            <div className="md:col-span-7 flex flex-col justify-start">
              <p className="font-editorial text-2xl sm:text-[28px] leading-snug text-[#0A0A0A] font-normal mb-6 text-balance">
                {SITE.about.keyStatement}
              </p>

              {SITE.about.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={`text-[#6B6B6B] text-[15px] sm:text-base leading-relaxed font-sans ${
                    idx === SITE.about.paragraphs.length - 1 ? 'mb-10' : 'mb-4'
                  }`}
                >
                  {paragraph}
                </p>
              ))}

              <div className="border-t border-b border-[#E8E8E8] divide-y divide-[#E8E8E8] mb-10 font-sans text-sm">
                {SITE.location && (
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <span className="text-[#6B6B6B] uppercase tracking-wider text-[11px] font-medium">
                      Location
                    </span>
                    <span className="text-[#0A0A0A] font-medium text-right">
                      {SITE.location}
                    </span>
                  </div>
                )}
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <span className="text-[#6B6B6B] uppercase tracking-wider text-[11px] font-medium">
                    Experience
                  </span>
                  <span className="text-[#0A0A0A] font-medium tabular-nums">
                    {SITE.about.facts.experience}
                  </span>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <span className="text-[#6B6B6B] uppercase tracking-wider text-[11px] font-medium">
                    Currently
                  </span>
                  <span className="text-[#0A0A0A] font-medium text-right">
                    {SITE.about.facts.currently}
                  </span>
                </div>
                {SITE.availability && (
                  <div className="py-3.5 flex items-center justify-between gap-4">
                    <span className="text-[#6B6B6B] uppercase tracking-wider text-[11px] font-medium">
                      Available for
                    </span>
                    <span className="text-[#0A0A0A] font-medium text-right">
                      {SITE.availability}
                    </span>
                  </div>
                )}
              </div>

              {SITE.resumeUrl && (
                <div>
                  <a
                    href={SITE.resumeUrl}
                    download
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#0A0A0A] text-[#0A0A0A] text-sm font-semibold tracking-wide hover:bg-[#F24E2B] hover:border-[#F24E2B] hover:text-white transition-all duration-300"
                  >
                    <span>Download CV</span>
                    <span>↓</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 04 / SKILLS & TECHNOLOGIES */}
      <section
        id="skills"
        className="w-full relative z-20 bg-[#fbf9f8] border-t border-[#E8E8E8] py-24"
      >
        <div className="max-w-[1100px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 pb-6 border-b border-[#E8E8E8]">
            <div>
              <span className="text-[11px] uppercase tracking-[0.1em] font-medium text-[#6B6B6B] font-sans block mb-2">
                04. Expertise &amp; Capabilities
              </span>
              <h2 className="font-editorial text-[28px] sm:text-[36px] lg:text-5xl font-normal text-[#0A0A0A] tracking-[-0.01em]">
                Skills &amp; Technologies
              </h2>
            </div>

            <p className="text-sm text-[#6B6B6B] max-w-xs mt-4 md:mt-0 font-sans leading-relaxed">
              Languages, frameworks, databases and deployment tools used across
              production systems.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
            {SKILL_GROUPS.map((group) => (
              <div key={group.category} className="flex flex-col gap-4">
                <div className="flex items-center gap-2 pb-2 border-b border-[#E8E8E8]">
                  <span
                    className={`w-1.5 h-1.5 inline-block ${
                      group.accent ? 'bg-[#F24E2B]' : 'bg-neutral-400'
                    }`}
                  />
                  <span className="text-[11px] font-sans font-medium uppercase tracking-[0.1em] text-[#0A0A0A]">
                    {group.category}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {group.items.map((skillName) => {
                    const isSelected = selectedSkill === skillName;
                    return (
                      <button
                        key={skillName}
                        type="button"
                        onClick={() => setSelectedSkill(skillName)}
                        className={`border rounded-full px-3.5 py-1.5 text-xs font-sans tracking-wide transition-colors text-left ${
                          isSelected
                            ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                            : 'border-[#E8E8E8] text-neutral-800 bg-white hover:border-[#F24E2B] hover:text-[#F24E2B]'
                        }`}
                      >
                        {skillName}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {matchingProjects.length > 0 && (
            <div className="mt-12 p-5 sm:p-6 bg-white border border-[#E8E8E8] flex flex-col md:flex-row md:items-center justify-between gap-4 overflow-hidden">
              <div className="space-y-1 min-w-0">
                <div className="text-[11px] font-sans text-[#F24E2B] uppercase tracking-[0.1em] font-semibold break-words">
                  {selectedSkill}
                </div>
                <p className="text-sm text-[#6B6B6B]">
                  Used in {matchingProjects.length} featured{' '}
                  {matchingProjects.length === 1 ? 'project' : 'projects'}.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
                {matchingProjects.map((project) => (
                  <button
                    key={project.slug}
                    type="button"
                    onClick={() => onOpenProject(project)}
                    className="inline-flex items-center gap-1.5 max-w-full px-4 py-2 rounded-2xl sm:rounded-full border border-[#E8E8E8] text-xs font-medium text-[#0A0A0A] hover:border-[#F24E2B] hover:text-[#F24E2B] transition-colors text-left"
                  >
                    <span className="min-w-0 break-words leading-snug">
                      {project.title}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 05 / WORK EXPERIENCE & EDUCATION */}
      <section
        id="experience"
        className="w-full relative z-20 bg-[#fbf9f8] border-t border-[#E8E8E8] py-24"
      >
        <div className="max-w-[1100px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 pb-6 border-b border-[#E8E8E8]">
            <div>
              <span className="text-[11px] uppercase tracking-[0.1em] font-medium text-[#6B6B6B] font-sans block mb-2">
                05. Journey &amp; Experience
              </span>
              <h2 className="font-editorial text-[28px] sm:text-[36px] lg:text-5xl font-normal text-[#0A0A0A] tracking-[-0.01em]">
                Work Experience
              </h2>
            </div>

            <p className="text-sm text-[#6B6B6B] max-w-xs mt-4 md:mt-0 font-sans leading-relaxed">
              Production engineering across UI architecture, server-side
              business logic, real-time streaming and deployments.
            </p>
          </div>

          <div className="relative pl-6 sm:pl-8 border-l border-neutral-300 space-y-12 sm:space-y-16">
            {EXPERIENCE.map((entry) => (
              <div key={entry.company} className="relative group">
                <div
                  className={`absolute -left-[29px] sm:-left-[37px] top-2 w-2 h-2 ring-4 ring-[#fbf9f8] ${
                    entry.isCurrent ? 'bg-[#F24E2B]' : 'bg-[#0A0A0A]'
                  }`}
                />
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-2">
                  <div className="flex flex-wrap items-baseline gap-2 sm:gap-3">
                    <h3 className="font-editorial text-2xl sm:text-3xl font-normal text-[#0A0A0A]">
                      {entry.company}
                    </h3>
                    <span
                      className={`text-xs font-sans uppercase tracking-[0.08em] font-medium ${
                        entry.isCurrent ? 'text-[#F24E2B]' : 'text-neutral-600'
                      }`}
                    >
                      {entry.title}
                    </span>
                  </div>
                  <span className="font-sans text-xs sm:text-sm text-neutral-500 tabular-nums">
                    {entry.dates}
                  </span>
                </div>

                <div className="text-xs font-sans text-[#6B6B6B] mb-4">
                  {entry.stack.join(' · ')}
                </div>

                <ul className="mt-3 space-y-2.5 text-sm text-[#6B6B6B] font-sans leading-relaxed max-w-3xl">
                  {entry.bullets.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        className={`font-editorial mt-0.5 ${
                          entry.isCurrent ? 'text-[#F24E2B]' : 'text-[#0A0A0A]'
                        }`}
                      >
                        —
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Education & Certification Block */}
          <div id="education" className="mt-20 pt-12 border-t border-[#E8E8E8]">
            <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-4 mb-8">
              <span className="text-[11px] uppercase tracking-[0.1em] font-medium text-[#6B6B6B] font-sans">
                Academic Background &amp; Training
              </span>
              <span className="font-editorial text-2xl sm:text-3xl text-[#0A0A0A]">
                Education &amp; Certification
              </span>
            </div>

            <div className="space-y-4">
              {EDUCATION.map((edu) => (
                <div
                  key={`${edu.degree}-${edu.institution}`}
                  className="p-6 sm:p-8 bg-white border border-[#E8E8E8] flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <h4 className="font-editorial text-xl sm:text-2xl font-normal text-[#0A0A0A]">
                        {edu.degree}
                      </h4>
                      <span className="text-xs font-sans text-[#6B6B6B] font-medium">
                        — {edu.institution}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#6B6B6B] font-sans leading-relaxed max-w-2xl">
                      {edu.detail}
                    </p>
                  </div>

                  <div className="flex flex-col md:items-end gap-1 font-sans text-xs text-[#6B6B6B] whitespace-nowrap tabular-nums">
                    <span className="text-[#0A0A0A] font-medium">{edu.dates}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 06 / PROCESS */}
      <section
        id="process"
        className="w-full relative z-20 bg-[#fbf9f8] border-t border-[#E8E8E8] py-24"
      >
        <div className="max-w-[1100px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 pb-6 border-b border-[#E8E8E8]">
            <div>
              <span className="text-[11px] uppercase tracking-[0.1em] font-medium text-[#6B6B6B] font-sans block mb-2">
                06. Process
              </span>
              <h2 className="font-editorial text-[28px] sm:text-[36px] lg:text-5xl font-normal text-[#0A0A0A] tracking-[-0.01em]">
                Approach &amp; Methodology
              </h2>
            </div>

            <p className="text-sm text-[#6B6B6B] max-w-xs mt-4 md:mt-0 font-sans leading-relaxed">
              Practical steps from understanding business rules to monitoring
              production releases.
            </p>
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-[8px] left-0 right-0 h-[1px] bg-[#0A0A0A]/15 z-0"
            />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-10 relative z-10">
              {PROCESS_STEPS.map((step, idx) => (
                <div key={step.number} className="group flex flex-col">
                  <div className="flex items-center mb-6">
                    <div className="inline-flex items-center gap-3 bg-[#fbf9f8] pr-3">
                      <div className="w-[7px] h-[7px] bg-[#0A0A0A] group-hover:bg-[#F24E2B] transition-colors duration-300 shrink-0" />
                      <span className="text-[11px] leading-4 font-sans tracking-[0.1em] uppercase text-[#F24E2B] font-medium whitespace-nowrap">
                        {step.phase}
                      </span>
                    </div>
                    {idx === PROCESS_STEPS.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="hidden md:block flex-1 h-4 bg-[#fbf9f8]"
                      />
                    )}
                  </div>

                  <div
                    className="font-editorial select-none tracking-tight leading-none text-5xl sm:text-6xl text-[#0A0A0A]/25 group-hover:text-[#F24E2B] transition-colors duration-300 mb-3 tabular-nums"
                    style={{
                      WebkitTextStroke: '1.5px currentColor',
                      color: 'transparent',
                    }}
                  >
                    {step.number}
                  </div>

                  <h3 className="font-editorial text-2xl font-normal text-[#0A0A0A] mb-2 group-hover:text-[#F24E2B] transition-colors duration-300">
                    {step.title}
                  </h3>

                  <p className="text-sm text-[#6B6B6B] font-sans leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 07 / TESTIMONIALS — Hidden cleanly when TESTIMONIALS is empty */}
      {TESTIMONIALS.length > 0 && (
        <section
          id="testimonials"
          className="w-full relative z-20 bg-[#fbf9f8] border-t border-[#E8E8E8] py-24"
        >
          <div className="max-w-[1100px] mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-[#E8E8E8]">
              <div>
                <span className="text-[11px] uppercase tracking-[0.1em] font-medium text-[#6B6B6B] font-sans block mb-2">
                  07. Endorsements
                </span>
                <h2 className="font-editorial text-[28px] sm:text-[36px] lg:text-5xl font-normal text-[#0A0A0A] tracking-[-0.01em]">
                  Selected Endorsements
                </h2>
              </div>
            </div>

            <div className="p-8 sm:p-12 lg:p-16 bg-white border border-[#E8E8E8] relative overflow-hidden">
              <div className="flex flex-col justify-between min-h-[240px]">
                <div className="font-editorial text-6xl text-[#F24E2B] leading-none select-none -mb-3">
                  “
                </div>
                <div className="relative my-auto py-2">
                  <p
                    className={`font-editorial text-2xl sm:text-3xl lg:text-4xl font-normal leading-snug text-[#0A0A0A] transition-opacity duration-200 ${
                      quoteVisible ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    {TESTIMONIALS[testimonialIdx].quote}
                  </p>
                </div>
                <div className="pt-8 mt-6 border-t border-[#E8E8E8] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div
                    className={`transition-opacity duration-200 ${
                      quoteVisible ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <h4 className="font-editorial text-lg sm:text-xl font-normal text-[#0A0A0A]">
                      {TESTIMONIALS[testimonialIdx].author}
                    </h4>
                    <span className="text-xs sm:text-sm text-[#6B6B6B] font-sans block mt-0.5">
                      {TESTIMONIALS[testimonialIdx].role}
                    </span>
                  </div>

                  {TESTIMONIALS.length > 1 && (
                    <div className="flex items-center gap-4 self-end sm:self-auto">
                      <span className="text-xs font-mono tracking-widest text-[#6B6B6B] tabular-nums select-none">
                        {testimonialIdx + 1} / {TESTIMONIALS.length}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Previous endorsement"
                          onClick={() =>
                            changeTestimonial(
                              (testimonialIdx - 1 + TESTIMONIALS.length) %
                                TESTIMONIALS.length,
                            )
                          }
                          className="w-10 h-10 rounded-full border border-neutral-300 flex items-center justify-center text-[#0A0A0A] hover:border-[#0A0A0A] hover:text-[#F24E2B] hover:bg-neutral-50 transition-all duration-200"
                        >
                          <span className="text-base leading-none">←</span>
                        </button>
                        <button
                          type="button"
                          aria-label="Next endorsement"
                          onClick={() =>
                            changeTestimonial(
                              (testimonialIdx + 1) % TESTIMONIALS.length,
                            )
                          }
                          className="w-10 h-10 rounded-full border border-neutral-300 flex items-center justify-center text-[#0A0A0A] hover:border-[#0A0A0A] hover:text-[#F24E2B] hover:bg-neutral-50 transition-all duration-200"
                        >
                          <span className="text-base leading-none">→</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
