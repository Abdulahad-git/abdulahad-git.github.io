import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, X } from 'lucide-react';
import { SITE, ServiceItem } from '../data/site';
import { ARCHIVE_ITEMS, ArchiveItem } from '../data/archive';
import { PROJECTS, ProjectItem } from '../data/projects';

interface ServicesArchiveContactProps {
  onNavigate: (sectionId: string) => void;
  onOpenProject: (project: ProjectItem) => void;
}

function ServiceIcon({ type }: { type: ServiceItem['icon'] }) {
  switch (type) {
    case 'code':
      return (
        <svg className="w-5 h-5 stroke-current" fill="none" strokeWidth="1.75" viewBox="0 0 24 24">
          <path
            d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'payments':
      return (
        <svg className="w-5 h-5 stroke-current" fill="none" strokeWidth="1.75" viewBox="0 0 24 24">
          <path
            d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'realtime':
      return (
        <svg className="w-5 h-5 stroke-current" fill="none" strokeWidth="1.75" viewBox="0 0 24 24">
          <path
            d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'cloud':
    default:
      return (
        <svg className="w-5 h-5 stroke-current" fill="none" strokeWidth="1.75" viewBox="0 0 24 24">
          <path
            d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function ServicesArchiveContact({
  onNavigate,
  onOpenProject,
}: ServicesArchiveContactProps) {
  const servicesRef = useRef<HTMLElement | null>(null);
  const [expandedServiceId, setExpandedServiceId] = useState<string | null>(null);
  const [selectedArchive, setSelectedArchive] = useState<ArchiveItem | null>(null);

  const [img1Err, setImg1Err] = useState(false);
  const [img2Err, setImg2Err] = useState(false);

  // Contact state
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [localClock, setLocalClock] = useState('');

  // Dynamic India IST clock
  useEffect(() => {
    const locationLabel = SITE.location ? SITE.location.toUpperCase() : 'INDIA';
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date());
        setLocalClock(`${locationLabel} — ${formatted} GMT+5:30`);
      } catch {
        setLocalClock(`${locationLabel} — GMT+5:30`);
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selectedArchive) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedArchive(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedArchive]);

  const handleInquireService = (serviceTitle: string) => {
    setMessage(
      `Hi Abdul, I would like to discuss a project focused on ${serviceTitle}.`,
    );
    setFormSubmitted(false);
    onNavigate('#contact');
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2400);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setFormError('Please fill in your name, email, and message.');
      return;
    }

    setIsSubmitting(true);
    setFormSubmitted(false);
    setFormError(null);

    try {
      const apiBase = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
      const response = await fetch(`${apiBase}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
          website,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok) {
        setFormError(
          data.error ||
            'Could not send your message right now. Please try emailing directly.',
        );
        return;
      }

      setFormSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
      setWebsite('');
    } catch {
      setFormError(
        'Network error while sending your message. Please try again or email directly.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleArchiveRowClick = (item: ArchiveItem) => {
    if (item.projectSlug) {
      const match = PROJECTS.find((p) => p.slug === item.projectSlug);
      if (match) {
        onOpenProject(match);
        return;
      }
    }
    setSelectedArchive(item);
  };

  const currentYear = new Date().getFullYear();

  return (
    <>
      {/* ORANGE SERVICES ACCENT SECTION */}
      <section
        ref={servicesRef}
        id="services"
        data-purpose="services-accent-section"
        className="w-full bg-[#F24E2B] text-white py-20 lg:py-24 relative z-20"
      >
        <div className="max-w-[1100px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Content Block */}
            <div className="lg:col-span-5 flex flex-col justify-start">
              <span className="text-[11px] uppercase tracking-[0.1em] font-medium text-white/85 mb-3 block">
                {SITE.servicesSection.eyebrow}
              </span>
              <h2 className="font-editorial text-[28px] sm:text-[36px] lg:text-[44px] leading-[1.15] font-normal tracking-[-0.01em] mb-6 text-balance">
                {SITE.servicesSection.headline}
              </h2>
              <p className="text-white/90 text-base leading-relaxed mb-8 max-w-sm">
                {SITE.servicesSection.description}
              </p>

              {/* Editorial Monochrome Mini-Grid */}
              <div className="grid grid-cols-2 gap-4 mt-2 max-w-xs">
                <div className="h-28 overflow-hidden bg-black/15 border border-white/25">
                  {!img1Err ? (
                    <img
                      src={`${import.meta.env.BASE_URL}src/assets/images/services_code_workspace_1795926559114.jpg`}
                      alt="Software development workstation"
                      referrerPolicy="no-referrer"
                      onError={() => setImg1Err(true)}
                      className="w-full h-full object-cover grayscale opacity-90 transition-transform duration-700 ease-out hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-end p-3 font-sans text-[11px] text-white/75 uppercase tracking-[0.08em]">
                      Workspace
                    </div>
                  )}
                </div>

                <div className="h-28 overflow-hidden bg-black/15 border border-white/25">
                  {!img2Err ? (
                    <img
                      src={`${import.meta.env.BASE_URL}src/assets/images/services_engineering_collab_1795926558996.jpg`}
                      alt="System architecture planning"
                      referrerPolicy="no-referrer"
                      onError={() => setImg2Err(true)}
                      className="w-full h-full object-cover grayscale opacity-90 transition-transform duration-700 ease-out hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-end p-3 font-sans text-[11px] text-white/75 uppercase tracking-[0.08em]">
                      Architecture
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Content: Interactive Service List */}
            <div className="lg:col-span-7 flex flex-col divide-y divide-white/20 border-t border-b border-white/20">
              {SITE.services.map((service) => {
                const isExpanded = expandedServiceId === service.id;
                return (
                  <div key={service.id} className="py-5">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedServiceId(isExpanded ? null : service.id)
                      }
                      className="service-row w-full flex items-center justify-between text-left group cursor-pointer hover:bg-white/10 px-3 -mx-3 py-2 rounded-lg transition-all duration-300"
                    >
                      <div className="flex items-center gap-4 sm:gap-6">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-white/15 text-white transition-transform duration-500 ease-out group-hover:rotate-12 group-hover:bg-white/25 shrink-0">
                          <ServiceIcon type={service.icon} />
                        </div>
                        <div>
                          <span className="text-[11px] font-sans tracking-[0.1em] uppercase text-white/75 block tabular-nums">
                            {service.number}
                          </span>
                          <h3 className="text-lg sm:text-xl font-medium tracking-tight text-white group-hover:translate-x-1.5 transition-transform duration-300">
                            {service.title}
                          </h3>
                        </div>
                      </div>

                      <span className="w-10 h-10 rounded-full bg-white text-[#F24E2B] flex items-center justify-center transform group-hover:scale-110 group-hover:bg-neutral-900 group-hover:text-white transition-all duration-300 shrink-0">
                        <span
                          className={`text-sm font-bold leading-none transition-transform duration-300 ${
                            isExpanded ? 'rotate-90' : ''
                          }`}
                        >
                          ↗
                        </span>
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="mt-3 pl-14 pr-2 space-y-4 text-sm text-white/95">
                        <p className="leading-relaxed">{service.description}</p>
                        <div>
                          <button
                            type="button"
                            onClick={() => handleInquireService(service.title)}
                            className="px-5 py-2 rounded-full bg-[#0A0A0A] text-white text-xs font-semibold hover:bg-white hover:text-[#0A0A0A] transition-colors"
                          >
                            Inquire about this →
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 07 / ARCHIVE */}
      <section
        id="archive"
        className="w-full relative z-20 bg-[#fbf9f8] border-t border-[#E8E8E8] py-24"
      >
        <div className="max-w-[1100px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-[#E8E8E8]">
            <div>
              <span className="text-[11px] uppercase tracking-[0.1em] font-medium text-[#6B6B6B] font-sans block mb-2">
                07. Archive
              </span>
              <h2 className="font-editorial text-[28px] sm:text-[36px] lg:text-5xl font-normal text-[#0A0A0A] tracking-[-0.01em] tabular-nums">
                Project Index ({ARCHIVE_ITEMS.length})
              </h2>
            </div>

            <p className="text-sm text-[#6B6B6B] max-w-xs mt-4 md:mt-0 font-sans leading-relaxed">
              Full index of shipped production systems. Select any row to read
              implementation notes.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8E8E8] text-[11px] font-sans tracking-[0.1em] uppercase text-neutral-500">
                  <th className="py-4 font-medium w-28">Year</th>
                  <th className="py-4 font-medium">Project</th>
                  <th className="py-4 font-medium hidden sm:table-cell">Stack</th>
                  <th className="py-4 font-medium text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E8E8] text-sm font-sans">
                {ARCHIVE_ITEMS.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => handleArchiveRowClick(item)}
                    tabIndex={0}
                    role="button"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleArchiveRowClick(item);
                      }
                    }}
                    className="group transition-colors duration-200 hover:bg-neutral-100/80 cursor-pointer focus-visible:outline-none focus-visible:bg-neutral-100"
                  >
                    <td className="py-5 font-sans text-xs text-neutral-500 tabular-nums whitespace-nowrap pr-4">
                      {item.year || '—'}
                    </td>
                    <td className="py-5 font-editorial text-lg sm:text-xl text-[#0A0A0A] group-hover:text-[#F24E2B] transition-colors pr-4">
                      {item.title}
                    </td>
                    <td className="py-5 font-sans text-xs text-neutral-500 hidden sm:table-cell pr-4">
                      {item.stack}
                    </td>
                    <td className="py-5 text-right font-sans text-xs text-neutral-500 group-hover:text-[#F24E2B] transition-colors whitespace-nowrap">
                      {item.confidential ? 'Confidential' : '↗'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 08 / DARK CONTACT SECTION & FOOTER */}
      <footer
        id="contact"
        className="w-full bg-[#0A0A0A] text-white pt-24 pb-12 relative z-20"
      >
        <div className="max-w-[1100px] mx-auto px-6">
          {/* Eyebrow & Optional Availability Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-12">
            <span className="text-[11px] uppercase tracking-[0.2em] font-medium text-neutral-400 font-sans">
              08. Contact
            </span>
            {SITE.availability && (
              <div className="inline-flex items-center gap-2 text-neutral-200 text-xs font-sans">
                <span className="w-2 h-2 bg-emerald-500 inline-block" aria-hidden="true" />
                <span className="font-medium tracking-wide">{SITE.availability}</span>
              </div>
            )}
          </div>

          {/* Main Contact Headline */}
          <div className="max-w-3xl mb-14">
            <h2 className="font-editorial text-4xl sm:text-6xl lg:text-7xl font-normal leading-[1.08] tracking-tight text-white mb-6 text-balance">
              {SITE.contact.headline}
            </h2>
            <p className="text-neutral-300 text-base sm:text-lg font-sans leading-relaxed max-w-xl">
              {SITE.contact.subtitle}
            </p>
          </div>

          {/* Interactive Email Copy Pill */}
          <div className="mb-16 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-[#F24E2B] hover:bg-[#D93E1D] text-white text-sm font-semibold tracking-wide transition-colors duration-300"
            >
              <span>
                {copiedEmail ? `Copied ${SITE.email}` : SITE.email}
              </span>
              {copiedEmail ? (
                <Check className="w-4 h-4 shrink-0" />
              ) : (
                <Copy className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:scale-110" />
              )}
            </button>

            <a
              href={`mailto:${SITE.email}`}
              className="text-neutral-400 hover:text-white text-xs font-sans tracking-wider uppercase underline underline-offset-4 transition-colors"
            >
              Open Mail App ↗
            </a>
          </div>

          {/* Minimalist Underline Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20 max-w-2xl"
          >
            <div className="flex flex-col gap-2">
              <label
                htmlFor="contact-name"
                className="text-[11px] font-sans tracking-[0.1em] uppercase text-neutral-400"
              >
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={SITE.contact.namePlaceholder}
                className="w-full bg-transparent border-b border-white/25 py-3 text-white placeholder-white/40 focus:border-[#F24E2B] focus:outline-none transition-colors font-sans text-sm"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="contact-email"
                className="text-[11px] font-sans tracking-[0.1em] uppercase text-neutral-400"
              >
                Your Email
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={SITE.contact.emailPlaceholder}
                className="w-full bg-transparent border-b border-white/25 py-3 text-white placeholder-white/40 focus:border-[#F24E2B] focus:outline-none transition-colors font-sans text-sm"
              />
            </div>

            <div className="flex flex-col gap-2 md:col-span-2">
              <label
                htmlFor="contact-message"
                className="text-[11px] font-sans tracking-[0.1em] uppercase text-neutral-400"
              >
                Your Message
              </label>
              <textarea
                id="contact-message"
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={SITE.contact.messagePlaceholder}
                className="w-full bg-transparent border-b border-white/25 py-3 text-white placeholder-white/40 focus:border-[#F24E2B] focus:outline-none transition-colors font-sans text-sm resize-none"
              />
            </div>

            {/* Honeypot field for spam bots */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
            />

            <div className="md:col-span-2 flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-white text-[#0A0A0A] hover:bg-[#F24E2B] hover:text-white disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 font-semibold text-sm tracking-wide"
              >
                <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                <span className="text-base leading-none">→</span>
              </button>

              {formSubmitted && (
                <div
                  role="status"
                  className="text-sm text-emerald-400 font-sans flex items-center gap-2"
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Thank you! Your inquiry has been sent to {SITE.email}.</span>
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="text-sm text-[#ffb4a4] font-sans"
                >
                  {formError}
                </div>
              )}
            </div>
          </form>

          {/* Footer Base */}
          <div className="pt-12 border-t border-white/10 flex flex-col gap-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1">
                <div className="font-sans text-sm text-white font-medium">
                  © {currentYear} {SITE.name}
                </div>
                <div className="text-xs text-neutral-400 font-sans">
                  {SITE.footer.tagline}
                </div>
              </div>

              <nav
                aria-label="Footer Navigation"
                className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-neutral-400 font-sans"
              >
                {[
                  ['Home', '#home'],
                  ['Work', '#projects'],
                  ['About', '#about'],
                  ['Skills', '#skills'],
                  ['Experience', '#experience'],
                  ['Process', '#process'],
                  ['Archive', '#archive'],
                  ['Contact', '#contact'],
                ].map(([label, href]) => (
                  <a
                    key={href}
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(href);
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-6 border-t border-white/10 text-xs text-neutral-400">
              <div className="flex flex-wrap items-center gap-4">
                {SITE.githubUrl && (
                  <a
                    href={SITE.githubUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                    className="hover:text-white transition-colors"
                  >
                    GitHub ↗
                  </a>
                )}
                {SITE.linkedinUrl && (
                  <a
                    href={SITE.linkedinUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                    className="hover:text-white transition-colors"
                  >
                    LinkedIn ↗
                  </a>
                )}
                {SITE.twitterUrl && (
                  <a
                    href={SITE.twitterUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                    className="hover:text-white transition-colors"
                  >
                    X / Twitter ↗
                  </a>
                )}
              </div>

              <div className="flex items-center gap-6 self-end sm:self-auto">
                <span className="font-sans text-[11px] text-neutral-400 tracking-wider uppercase tabular-nums">
                  {localClock}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('#home')}
                  className="hover:text-white transition-colors flex items-center gap-1"
                >
                  <span>Back to top</span>
                  <span>↑</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Archive Fallback Detail Modal (Portaled above all sections) */}
      {selectedArchive &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="archive-modal-title"
            data-lenis-prevent
            onClick={() => setSelectedArchive(null)}
            className="fixed inset-0 z-[1000] bg-[#0A0A0A]/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl bg-[#fbf9f8] text-[#0A0A0A] border border-[#E8E8E8] rounded-sm overflow-hidden"
            >
              <div className="flex items-start justify-between gap-4 px-6 sm:px-8 pt-7 pb-5 border-b border-[#E8E8E8]">
                <div>
                  <div className="text-[11px] font-sans text-[#F24E2B] uppercase tracking-[0.1em] mb-1 tabular-nums">
                    Project{selectedArchive.year ? ` · ${selectedArchive.year}` : ''}
                  </div>
                  <h3
                    id="archive-modal-title"
                    className="font-editorial text-2xl sm:text-3xl font-normal text-[#0A0A0A]"
                  >
                    {selectedArchive.title}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close project details"
                  onClick={() => setSelectedArchive(null)}
                  className="w-10 h-10 rounded-full border border-[#E8E8E8] bg-white flex items-center justify-center hover:border-[#F24E2B] hover:text-[#F24E2B] transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-5 text-sm">
                <p className="text-base text-[#0A0A0A] leading-relaxed">
                  {selectedArchive.summary}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs font-sans text-[#6B6B6B]">
                  <span>{selectedArchive.stack}</span>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
