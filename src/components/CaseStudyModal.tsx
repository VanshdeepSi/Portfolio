import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, X } from 'lucide-react';
import { PORTFOLIO_DATA, PortfolioProject } from '../data/portfolio';

interface Props {
  project: PortfolioProject | null;
  onClose: () => void;
  onNext: () => void;
}

export function CaseStudyModal({ project, onClose, onNext }: Props) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const nextOrbRef = useRef<HTMLDivElement>(null);
  const nextQuickX = useRef<((v: number) => void) | null>(null);
  const nextQuickY = useRef<((v: number) => void) | null>(null);
  const [nextHovered, setNextHovered] = useState(false);

  useEffect(() => {
    const orb = nextOrbRef.current;
    if (orb) {
      nextQuickX.current = gsap.quickTo(orb, 'x', { duration: 0.3, ease: 'power3' });
      nextQuickY.current = gsap.quickTo(orb, 'y', { duration: 0.3, ease: 'power3' });
    }
  }, [project]);

  useEffect(() => {
    if (!project) {
      setNextHovered(false);
      return;
    }

    setNextHovered(false);
    scrollContainerRef.current?.focus({ preventScroll: true });
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const accent = project.theme?.accent ?? '#C83E2B';
  const currentIdx = PORTFOLIO_DATA.projects.findIndex((p) => p.id === project.id);
  const nextProject =
    PORTFOLIO_DATA.projects[(currentIdx + 1) % PORTFOLIO_DATA.projects.length];

  return (
    <div
      id="case-study-modal-scroll"
      ref={scrollContainerRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} Case Study`}
      data-lenis-prevent
      data-lenis-prevent-wheel
      data-lenis-prevent-touch
      onWheel={(e) => {
        e.stopPropagation();
        const el = e.currentTarget;
        const prevTop = el.scrollTop;
        const dy = e.deltaY;
        const canDown = dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1;
        const canUp = dy < 0 && el.scrollTop > 0;
        if (canDown || canUp) {
          requestAnimationFrame(() => {
            if (el.scrollTop === prevTop) el.scrollTop += dy;
          });
        }
      }}
      className="fixed inset-0 z-[200] bg-[#0B0B0C] text-[#F4F0E8] overflow-y-auto overscroll-contain will-change-scroll isolate focus:outline-none"
    >
      {/* Floating Magnetic Next-Case Orb (Split GPU Positioning vs Scale) */}
      <div
        ref={nextOrbRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[220] hidden lg:block will-change-transform"
      >
        <div
          id="case-next-orb"
          className="flex h-[78px] w-[78px] items-center justify-center rounded-full bg-[#C83E2B] text-[#FAF6F0] shadow-[0_14px_34px_rgba(200,62,43,0.45)] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: `translate(-50%, -50%) scale(${nextHovered ? 1 : 0.4})`,
            opacity: nextHovered ? 1 : 0,
          }}
        >
          <span className="text-[11px] font-medium tracking-[-0.01em]">Next case</span>
        </div>
      </div>

      {/* Clean Solid Sticky Header (Zero Scroll-Through Ghosting) */}
      <div className="sticky top-0 z-30 bg-[#0B0B0C] border-b border-white/15">
        <div className="mx-auto max-w-[1260px] px-6 sm:px-10 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-xl text-[#F4F0E8]">{project.title}</span>
            <span className="hidden sm:inline text-sm text-[#A6A198]">
              · {project.category} · {project.year}
            </span>
          </div>

          <div className="flex items-center gap-6 text-sm font-medium">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="editorial-link pb-0.5 hover:opacity-80"
                style={{ color: accent }}
              >
                <span>Live deployment</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-[#F4F0E8]/80 hover:text-[#F4F0E8] transition-colors"
            >
              <span>Close</span>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1260px] px-6 sm:px-10 pt-10 sm:pt-14 space-y-12">
        {/* Title & Role Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <h2 className="font-serif text-5xl sm:text-7xl leading-[0.94] tracking-[-0.02em]">
              {project.title}
            </h2>
          </div>
          <div className="lg:col-span-4 space-y-1.5">
            <p className="text-sm font-medium" style={{ color: accent }}>
              {project.role}
            </p>
            <p className="font-serif italic text-xl text-[#F4F0E8]/85">{project.tagline}</p>
          </div>
        </div>

        {/* High-Res Specimen Visual Frame */}
        <div className="overflow-hidden rounded-sm bg-black/40">
          <img
            src={project.image}
            alt={project.title}
            className="w-full aspect-[16/9] object-cover object-top"
          />
        </div>

        {/* 2-Column Editorial Breakdown (Zero bordered card boxes) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-8">
            <div>
              <h3 className="font-serif italic text-2xl mb-2.5" style={{ color: accent }}>
                Context &amp; Challenge
              </h3>
              <p className="text-base leading-relaxed text-[#F4F0E8]/85">{project.challenge}</p>
            </div>

            <div>
              <h3 className="font-serif italic text-2xl mb-2.5" style={{ color: accent }}>
                Engineering Solution
              </h3>
              <p className="text-base leading-relaxed text-[#F4F0E8]/85">{project.solution}</p>
            </div>

            <div className="space-y-3 border-t border-white/15 pt-6">
              <p className="text-sm font-medium text-[#A6A198]">Verified highlights</p>
              <ul className="space-y-2.5 text-sm text-[#F4F0E8]/85">
                {project.highlights.map((h) => (
                  <li key={h} className="flex gap-2.5">
                    <span style={{ color: accent }}>—</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-8 border-t lg:border-t-0 lg:border-l border-white/15 pt-8 lg:pt-0 lg:pl-10">
            <div className="space-y-5">
              <p className="font-serif italic text-2xl" style={{ color: accent }}>
                System Architecture
              </p>

              <div className="space-y-1">
                <p className="text-xs text-[#A6A198]">Interface</p>
                <p className="text-sm text-[#F4F0E8]">{project.architecture.interface}</p>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-[#A6A198]">Logic</p>
                <p className="text-sm text-[#F4F0E8]">{project.architecture.logic}</p>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-[#A6A198]">Infrastructure</p>
                <p className="text-sm text-[#F4F0E8]">{project.architecture.infrastructure}</p>
              </div>
            </div>

            <div className="space-y-2 border-t border-white/15 pt-6">
              <p className="text-xs text-[#A6A198]">Stack</p>
              <p className="text-sm text-[#F4F0E8]/85">{project.libraries.join(' · ')}</p>
            </div>

            <div className="flex flex-wrap items-center gap-7 pt-2 text-sm font-medium">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="editorial-link pb-0.5 hover:opacity-80"
                  style={{ color: accent }}
                >
                  <span>Live deployment</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="editorial-link text-[#F4F0E8] hover:text-[#C83E2B] pb-0.5"
                >
                  <span>GitHub repository</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Interactive Peeking "Next Case" Architectural Footer Stage */}
        <button
          id="case-next-stage"
          type="button"
          onMouseEnter={(e) => {
            if (nextOrbRef.current) {
              gsap.set(nextOrbRef.current, { x: e.clientX, y: e.clientY });
            }
            nextQuickX.current?.(e.clientX);
            nextQuickY.current?.(e.clientY);
            setNextHovered(true);
          }}
          onMouseMove={(e) => {
            nextQuickX.current?.(e.clientX);
            nextQuickY.current?.(e.clientY);
          }}
          onMouseLeave={() => setNextHovered(false)}
          onClick={() => {
            onNext();
            scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          }}
          className="group w-full border-t border-white/15 pt-12 text-center focus:outline-none cursor-pointer"
        >
          <p className="text-xs font-medium tracking-[0.06em] uppercase text-[#A6A198] mb-3">
            Next case
          </p>
          <h4 className="font-display font-semibold text-[clamp(2.6rem,6vw,5.4rem)] leading-[1.04] tracking-[-0.03em] text-[#F4F0E8] group-hover:text-[#C83E2B] transition-colors mb-8">
            {nextProject.title}
          </h4>

          {/* Bottom-Anchored Peeking Preview Window Rising on Hover */}
          <div className="mx-auto max-w-[540px] h-44 sm:h-56 overflow-hidden">
            <div className="w-full h-full rounded-t-md overflow-hidden border border-b-0 border-white/15 bg-[#141416] translate-y-[28%] group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_-18px_50px_rgba(0,0,0,0.65)]">
              <img
                src={nextProject.image}
                alt={nextProject.title}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}
