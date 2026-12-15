import gsap from 'gsap';
import { ArrowLeft, ArrowRight, Check, Copy, Menu, Send } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import {
  APPROACH_STEPS,
  CORE_SERVICES,
  PROJECTS,
  SECTION_THEME,
} from '../data/studioData';
import { ProjectCaseStudy, SectionId } from '../types/studio';
import { soundscape } from '../utils/soundscape';
import { NightmastCrest } from './NightmastCrest';

interface SectionOverlayProps {
  section: SectionId | null;
  focusedProjectId: string | null;
  onSelectSection: (section: SectionId, projectId?: string | null) => void;
  onClose: () => void;
  onOpenMenu: () => void;
}

const ProjectArtwork: React.FC<{ project: ProjectCaseStudy }> = ({ project }) => {
  const [bg, ink, accent] = project.palette;
  return (
    <div
      className="w-full h-44 rounded-xl border border-black/15 p-5 flex flex-col justify-between relative overflow-hidden"
      style={{ backgroundColor: bg, color: ink }}
    >
      <div className="flex items-center justify-between text-[11px] font-mono-tabular uppercase tracking-wider opacity-75">
        <span>{project.category}</span>
        <span>{project.year}</span>
      </div>

      {/* Geometric editorial crest */}
      <svg
        className="absolute right-4 bottom-3 w-28 h-28 opacity-20"
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="60" cy="60" r="44" stroke={ink} strokeWidth="2.5" />
        <ellipse cx="60" cy="60" rx="54" ry="18" transform="rotate(-24 60 60)" stroke={ink} strokeWidth="2" />
        <circle cx="60" cy="60" r="10" fill={accent} />
      </svg>

      <div>
        <div className="font-display-italic text-2xl font-semibold leading-tight">
          {project.name}
        </div>
        <div className="text-xs opacity-75 mt-1">{project.clientLocation}</div>
      </div>
    </div>
  );
};

export const SectionOverlay: React.FC<SectionOverlayProps> = ({
  section,
  focusedProjectId,
  onSelectSection,
  onClose,
  onOpenMenu,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const swoopTitleRef = useRef<HTMLDivElement | null>(null);
  const isClosingRef = useRef(false);

  const [selectedServiceFilter, setSelectedServiceFilter] = useState<string>('all');
  const [activeProjectId, setActiveProjectId] = useState<string>(focusedProjectId || PROJECTS[0].id);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactScope, setContactScope] = useState('Branding & Websites');
  const [contactNotes, setContactNotes] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (focusedProjectId) {
      setActiveProjectId(focusedProjectId);
    }
  }, [focusedProjectId]);

  useEffect(() => {
    if (!section || !cardRef.current) return;
    isClosingRef.current = false;

    const card = cardRef.current;
    const content = contentRef.current;
    const swoopTitle = swoopTitleRef.current;

    if (card.scrollTop) card.scrollTop = 0;

    const tl = gsap.timeline();
    tl.fromTo(
      card,
      {
        xPercent: 20,
        yPercent: 12,
        rotateY: -20,
        rotateX: 7,
        rotateZ: -10,
        scale: 0.44,
        opacity: 0.92,
      },
      {
        xPercent: 0,
        yPercent: 0,
        rotateY: 0,
        rotateX: 0,
        rotateZ: 0,
        scale: 1,
        opacity: 1,
        duration: 0.85,
        ease: 'power4.out',
      },
    );

    if (swoopTitle) {
      tl.fromTo(
        swoopTitle,
        { opacity: 0.95, scale: 1.05 },
        { opacity: 0, scale: 0.95, duration: 0.42, ease: 'power2.out' },
        0.22,
      );
    }

    if (content) {
      tl.fromTo(
        content,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.46, ease: 'power2.out' },
        0.34,
      );
    }

    return () => {
      tl.kill();
    };
  }, [section]);

  useEffect(() => {
    if (!section) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleBackToTower();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleBackToTower = () => {
    if (isClosingRef.current || !cardRef.current) {
      onClose();
      return;
    }
    isClosingRef.current = true;
    soundscape.playSwoosh(false);

    const tl = gsap.timeline({
      onComplete: () => {
        isClosingRef.current = false;
        onClose();
      },
    });

    if (contentRef.current) {
      tl.to(contentRef.current, { opacity: 0, duration: 0.18, ease: 'power2.in' }, 0);
    }
    tl.to(
      cardRef.current,
      {
        xPercent: 22,
        yPercent: 12,
        rotateY: -18,
        rotateX: 6,
        rotateZ: -11,
        scale: 0.36,
        opacity: 0,
        duration: 0.56,
        ease: 'power3.in',
      },
      0.06,
    );
  };

  if (!section) return null;

  const theme = SECTION_THEME[section];
  const currentProject = PROJECTS.find((p) => p.id === activeProjectId) ?? PROJECTS[0];

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('hello@nightmast.studio');
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim()) return;
    soundscape.playChime(587.33, 0.1, 0.25);
    setContactSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-5 md:p-8 pointer-events-auto"
      style={{ perspective: '1400px' }}
    >
      <div
        ref={cardRef}
        className="relative w-full h-full max-w-[1440px] rounded-[26px] md:rounded-[30px] shadow-2xl overflow-hidden flex flex-col"
        style={{
          backgroundColor: theme.cardBg,
          color: theme.ink,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Brief swoop watermark title seen during the 3D fly-in like 00:01 */}
        <div
          ref={swoopTitleRef}
          className="pointer-events-none absolute inset-0 flex items-center justify-center z-20"
        >
          <span className="font-display-italic text-6xl md:text-8xl opacity-45 select-none">
            {theme.headline}
          </span>
        </div>

        {/* Expanded Card Top Header (exact match to 00:02 & 00:05) */}
        <header
          className="shrink-0 px-5 py-4 md:px-10 md:py-5 flex items-center justify-between border-b"
          style={{ borderColor: theme.border }}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Open navigation menu"
              className="w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer"
              style={{ backgroundColor: theme.pillBg }}
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-[11px] font-semibold tracking-[0.2em] uppercase">
              {theme.label}
            </span>
          </div>

          <div className="hidden sm:flex items-center justify-center">
            <NightmastCrest size={30} />
          </div>

          <button
            type="button"
            onClick={handleBackToTower}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center transition-transform group-hover:-translate-x-0.5"
              style={{ backgroundColor: theme.pillBg }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </span>
            <span className="text-[11px] font-semibold tracking-[0.18em] uppercase whitespace-nowrap">
              BACK TO TOWER
            </span>
          </button>
        </header>

        {/* Scrollable Inner Page Body */}
        <div
          ref={contentRef}
          className="card-scroll flex-1 overflow-y-auto px-6 py-8 sm:px-10 md:px-16 md:py-12"
        >
          {section === 'about' && (
            <div className="max-w-5xl mx-auto">
              {/* Hero Editorial Headline matching 00:05 */}
              <h1 className="text-4xl sm:text-5xl md:text-[56px] font-medium tracking-tight leading-[1.06] mb-10 text-balance">
                Where we shine
                <span className="block opacity-60 font-normal">for growing teams.</span>
              </h1>

              {/* 2x2 Bordered Services Grid matching 00:05 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
                {CORE_SERVICES.map((svc) => (
                  <div
                    key={svc.id}
                    className="p-6 md:p-7 rounded-sm border flex flex-col justify-between min-h-[215px]"
                    style={{ borderColor: theme.border }}
                  >
                    <div>
                      <h2 className="text-lg font-semibold mb-2.5">{svc.title}</h2>
                      <p
                        className="text-[15px] leading-relaxed mb-5"
                        style={{ color: theme.mutedInk }}
                      >
                        {svc.description}
                      </p>
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() => onSelectSection('projects', svc.projectId)}
                        className="text-[14px] font-medium underline underline-offset-4 hover:opacity-70 transition-opacity text-left cursor-pointer"
                      >
                        {svc.linkLabel}
                      </button>
                      {svc.footnote && (
                        <div className="text-xs mt-1.5" style={{ color: theme.mutedInk }}>
                          {svc.footnote}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => onSelectSection('services')}
                  className="text-[15px] font-medium underline underline-offset-4 hover:opacity-70 transition-opacity cursor-pointer"
                >
                  See all of our services.
                </button>
              </div>

              {/* Second Editorial Section matching bottom of 00:05 */}
              <div
                className="mt-14 pt-12 border-t grid grid-cols-1 md:grid-cols-12 gap-8 items-start"
                style={{ borderColor: theme.border }}
              >
                <div className="md:col-span-6">
                  <h2 className="text-3xl sm:text-4xl md:text-[46px] font-medium tracking-tight leading-[1.08]">
                    A clear path.
                    <span className="block font-display-italic font-normal opacity-65 mt-1">
                      Humans you can call on.
                    </span>
                  </h2>
                </div>
                <div className="md:col-span-6 space-y-4 text-[15px] leading-relaxed" style={{ color: theme.mutedInk }}>
                  <p>
                    Nightmast Studio is an independent design, packaging, and web house in Hobart,
                    Tasmania. We work directly with founders and product teams who care how things
                    feel in the hand and click on screen.
                  </p>
                  <p>
                    No layers of account managers—just senior makers crafting brands that hold
                    attention after dark and in broad daylight.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onSelectSection('contact')}
                      className="px-5 py-2.5 rounded-full text-sm font-medium bg-[#121512] text-[#B2DC54] hover:opacity-90 transition-opacity inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Start a project</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectSection('approach')}
                      className="text-sm font-medium underline underline-offset-4 hover:opacity-70 cursor-pointer"
                      style={{ color: theme.ink }}
                    >
                      Read our approach
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {section === 'services' && (
            <div className="max-w-5xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                <h1 className="text-4xl sm:text-5xl md:text-[54px] font-medium tracking-tight leading-[1.06]">
                  Crafted in Hobart.
                  <span className="block opacity-80 font-normal">
                    Built to earn a second look.
                  </span>
                </h1>

                <div
                  className="flex flex-wrap items-center gap-1 p-1 rounded-lg self-start"
                  style={{ backgroundColor: theme.pillBg }}
                >
                  {['all', ...CORE_SERVICES.map((s) => s.id)].map((id) => {
                    const label =
                      id === 'all'
                        ? 'All'
                        : CORE_SERVICES.find((s) => s.id === id)?.title ?? id;
                    const active = selectedServiceFilter === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedServiceFilter(id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          active ? 'bg-[#101820] text-[#BCE6FB]' : 'hover:bg-black/5'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {CORE_SERVICES.filter(
                  (s) => selectedServiceFilter === 'all' || s.id === selectedServiceFilter,
                ).map((svc, idx) => (
                  <div
                    key={svc.id}
                    className="p-7 rounded-sm border flex flex-col justify-between"
                    style={{ borderColor: theme.border }}
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs font-mono-tabular opacity-80 mb-3">
                        <span>0{idx + 1}. DISCIPLINE</span>
                        <span>TYPICAL TIMELINE · {svc.timeline}</span>
                      </div>
                      <h2 className="text-2xl font-semibold mb-3">{svc.title}</h2>
                      <p className="text-[15px] leading-relaxed mb-6" style={{ color: theme.mutedInk }}>
                        {svc.description}
                      </p>

                      <div className="border-t pt-4 mb-6" style={{ borderColor: theme.border }}>
                        <div className="text-xs font-semibold uppercase tracking-wider opacity-80 mb-2.5">
                          Included Deliverables
                        </div>
                        <ul className="grid grid-cols-2 gap-y-1.5 gap-x-3 text-sm">
                          {svc.deliverables.map((d) => (
                            <li key={d} className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-55 shrink-0" />
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => onSelectSection('projects', svc.projectId)}
                        className="text-sm font-medium underline underline-offset-4 hover:opacity-70 cursor-pointer"
                      >
                        {svc.linkLabel}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectSection('contact')}
                        className="px-4 py-2 rounded-full text-xs font-medium bg-[#101820] text-[#BCE6FB] hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        Enquire
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'projects' && (
            <div className="max-w-5xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                <h1 className="text-4xl sm:text-5xl md:text-[54px] font-medium tracking-tight leading-[1.06]">
                  Selected releases.
                  <span className="block opacity-80 font-normal">Made after dark.</span>
                </h1>
                <div className="text-xs font-mono-tabular uppercase tracking-wider opacity-80">
                  {PROJECTS.length} FEATURED CASE STUDIES
                </div>
              </div>

              {/* Project Selector Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
                {PROJECTS.map((proj) => {
                  const isSelected = proj.id === currentProject.id;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => setActiveProjectId(proj.id)}
                      className={`p-4 rounded-sm border text-left transition-all cursor-pointer ${
                        isSelected ? 'bg-[#181510] text-[#F2DE94]' : 'hover:bg-black/5'
                      }`}
                      style={{ borderColor: isSelected ? '#181510' : theme.border }}
                    >
                      <div className="text-[11px] font-mono-tabular opacity-80">{proj.year}</div>
                      <div className="text-sm font-semibold mt-1 truncate">{proj.name}</div>
                    </button>
                  );
                })}
              </div>

              {/* Active Case Study Detail */}
              <div
                className="p-6 md:p-9 rounded-sm border grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
                style={{ borderColor: theme.border }}
              >
                <div className="lg:col-span-5 flex flex-col justify-between gap-5">
                  <ProjectArtwork project={currentProject} />
                  <div className="p-4 rounded-sm border" style={{ borderColor: theme.border }}>
                    <div className="text-[11px] font-semibold uppercase tracking-wider opacity-80 mb-1">
                      Measured Outcome
                    </div>
                    <div className="text-sm font-medium leading-relaxed">
                      {currentProject.outcome}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-mono-tabular uppercase tracking-wider opacity-80 mb-2">
                      {currentProject.category} · {currentProject.clientLocation}
                    </div>
                    <h2 className="text-3xl md:text-4xl font-display-italic font-semibold mb-4">
                      {currentProject.name}
                    </h2>
                    <p className="text-base leading-relaxed mb-7" style={{ color: theme.mutedInk }}>
                      {currentProject.summary}
                    </p>

                    <div className="mb-7">
                      <div className="text-xs font-semibold uppercase tracking-wider opacity-80 mb-3">
                        Scope & Artifacts
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {currentProject.deliverables.map((item) => (
                          <span
                            key={item}
                            className="px-3 py-1.5 text-xs font-medium border rounded-sm"
                            style={{ borderColor: theme.border }}
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-5 border-t flex flex-wrap items-center justify-between gap-4" style={{ borderColor: theme.border }}>
                    <button
                      type="button"
                      onClick={() => onSelectSection('contact')}
                      className="px-5 py-2.5 rounded-full text-sm font-medium bg-[#181510] text-[#F2DE94] hover:opacity-90 transition-opacity inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Build something similar</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectSection('services')}
                      className="text-sm font-medium underline underline-offset-4 hover:opacity-70 cursor-pointer"
                    >
                      Explore services
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {section === 'approach' && (
            <div className="max-w-5xl mx-auto">
              <h1 className="text-4xl sm:text-5xl md:text-[54px] font-medium tracking-tight leading-[1.06] mb-10 text-balance">
                A clear path.
                <span className="block opacity-60 font-normal">Humans you can call on.</span>
              </h1>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 mb-12">
                {APPROACH_STEPS.map((step) => (
                  <div
                    key={step.number}
                    className="p-7 rounded-sm border"
                    style={{ borderColor: theme.border }}
                  >
                    <div className="font-mono-tabular text-xs font-semibold opacity-60 mb-3">
                      {step.number}.
                    </div>
                    <h2 className="text-xl font-semibold mb-2.5">{step.title}</h2>
                    <p className="text-[15px] leading-relaxed" style={{ color: theme.mutedInk }}>
                      {step.summary}
                    </p>
                  </div>
                ))}
              </div>

              <div
                className="p-7 md:p-9 rounded-sm border flex flex-col md:flex-row md:items-center justify-between gap-6"
                style={{ borderColor: theme.border }}
              >
                <div>
                  <h3 className="text-2xl font-display-italic font-semibold mb-1.5">
                    Why “Open After Dark”?
                  </h3>
                  <p className="text-[15px] max-w-xl" style={{ color: theme.mutedInk }}>
                    Our best work happens when the inbox quiets down—late-evening studio sessions in
                    Hobart dedicated to deep craft, sharp writing, and unhurried prototyping.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectSection('contact')}
                  className="px-6 py-3 rounded-full text-sm font-medium bg-[#151221] text-[#C4B5FD] hover:opacity-90 transition-opacity shrink-0 cursor-pointer"
                >
                  Light up a brief
                </button>
              </div>
            </div>
          )}

          {section === 'contact' && (
            <div className="max-w-5xl mx-auto">
              <div className="mb-10">
                <div className="font-display-italic text-5xl sm:text-6xl md:text-7xl leading-none mb-4">
                  Contact
                </div>
                <h1 className="text-3xl sm:text-4xl font-medium tracking-tight leading-tight">
                  The lights are on.
                  <span className="block opacity-65 font-normal">Drop us a line.</span>
                </h1>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left: Interactive Brief Form */}
                <div
                  className="lg:col-span-7 p-6 md:p-8 rounded-sm border"
                  style={{ borderColor: theme.border }}
                >
                  {contactSubmitted ? (
                    <div className="py-10 text-center space-y-4">
                      <div className="w-12 h-12 rounded-full bg-[#1A110B] text-[#FF733F] mx-auto flex items-center justify-center">
                        <Check className="w-5 h-5" />
                      </div>
                      <h2 className="text-2xl font-display-italic font-semibold">
                        Beacon received, {contactName}.
                      </h2>
                      <p className="text-sm max-w-md mx-auto" style={{ color: theme.mutedInk }}>
                        We’ll reply to <span className="font-medium underline">{contactEmail}</span>{' '}
                        within one Hobart evening with next steps for your{' '}
                        <span className="font-medium">{contactScope}</span> project.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setContactSubmitted(false);
                          setContactNotes('');
                        }}
                        className="px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#1A110B] text-[#FF733F] cursor-pointer"
                      >
                        Send another note
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block">
                          <span className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                            Your Name
                          </span>
                          <input
                            type="text"
                            required
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                            placeholder="Alex Mercer"
                            className="w-full px-3.5 py-2.5 rounded-sm border bg-black/5 placeholder:text-black/40 text-sm focus:outline-none focus:ring-2 focus:ring-black/30"
                            style={{ borderColor: theme.border }}
                          />
                        </label>
                        <label className="block">
                          <span className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                            Email Address
                          </span>
                          <input
                            type="email"
                            required
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                            placeholder="alex@company.com"
                            className="w-full px-3.5 py-2.5 rounded-sm border bg-black/5 placeholder:text-black/40 text-sm focus:outline-none focus:ring-2 focus:ring-black/30"
                            style={{ borderColor: theme.border }}
                          />
                        </label>
                      </div>

                      <div>
                        <span className="block text-xs font-semibold uppercase tracking-wider mb-2">
                          What are we building?
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {[
                            'Branding & Websites',
                            'Packaging System',
                            'Interactive 3D Web',
                            'Film & Stills',
                          ].map((option) => (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setContactScope(option)}
                              className={`px-3.5 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                                contactScope === option
                                  ? 'bg-[#1A110B] text-[#FF733F] border-[#1A110B]'
                                  : 'hover:bg-black/5'
                              }`}
                              style={{ borderColor: contactScope === option ? '#1A110B' : theme.border }}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      </div>

                      <label className="block">
                        <span className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                          Project Notes
                        </span>
                        <textarea
                          rows={4}
                          value={contactNotes}
                          onChange={(e) => setContactNotes(e.target.value)}
                          placeholder="Tell us about your timeline, shelf goals, or launch window..."
                          className="w-full px-3.5 py-2.5 rounded-sm border bg-black/5 placeholder:text-black/40 text-sm focus:outline-none focus:ring-2 focus:ring-black/30 resize-none"
                          style={{ borderColor: theme.border }}
                        />
                      </label>

                      <button
                        type="submit"
                        className="w-full sm:w-auto px-6 py-3 rounded-full text-sm font-semibold bg-[#1A110B] text-[#FF733F] hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>Send Transmission</span>
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  )}
                </div>

                {/* Right: Studio Direct Coordinates */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="p-6 rounded-sm border" style={{ borderColor: theme.border }}>
                    <div className="text-xs font-semibold uppercase tracking-wider opacity-65 mb-2">
                      Direct Line
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-lg font-medium">hello@nightmast.studio</span>
                      <button
                        type="button"
                        onClick={() => void handleCopyEmail()}
                        className="px-3 py-1.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 hover:bg-black/5 cursor-pointer"
                        style={{ borderColor: theme.border }}
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="p-6 rounded-sm border space-y-3" style={{ borderColor: theme.border }}>
                    <div className="text-xs font-semibold uppercase tracking-wider opacity-65">
                      Hobart Studio
                    </div>
                    <div className="text-base font-medium">
                      Level 2, 18 Macquarie Wharf
                      <br />
                      Hobart TAS 7000, Australia
                    </div>
                    <div className="font-mono-tabular text-xs opacity-70 pt-1">
                      42.88°S · 147.33°E · OPEN AFTER DARK
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
