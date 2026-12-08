import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { PORTFOLIO_DATA, PortfolioProject, ProjectTheme } from '../data/portfolio';
import { LiquidProjectCanvas } from './LiquidProjectCanvas';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  velocityRef: React.MutableRefObject<number>;
  subscribeScroll: (cb: (progress: number, velocity: number) => void) => () => void;
  modalOpen: boolean;
  highlightedLibrary: string | null;
  onClearLibraryFilter: () => void;
  onOpenProject: (project: PortfolioProject) => void;
  onActiveThemeChange?: (theme: ProjectTheme) => void;
  onScrollToY?: (y: number, immediate?: boolean) => void;
}

const FEATURED_PROJECTS = PORTFOLIO_DATA.projects.filter((p) => p.featured);

const ARCHIVE_MATTE_BG: Record<string, { bg: string; tagLight: boolean }> = {
  'thapar-elc': { bg: '#E6E2D8', tagLight: true },
  'car-planet': { bg: '#14161A', tagLight: false },
  'the-mentalist': { bg: '#090D12', tagLight: false },
  meridian: { bg: '#19140F', tagLight: false },
  bhurakshak: { bg: '#0F1E1B', tagLight: false },
  'tata-steel-crack-detection': { bg: '#171B22', tagLight: false },
  areavibe: { bg: '#1D1B18', tagLight: false },
  'prism-web': { bg: '#14121C', tagLight: false },
  routemind: { bg: '#12191E', tagLight: false },
};

export function ProjectsCinemaReel({
  velocityRef,
  subscribeScroll,
  modalOpen,
  highlightedLibrary,
  onClearLibraryFilter,
  onOpenProject,
  onActiveThemeChange,
  onScrollToY,
}: Props) {
  const pinSectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const mediaWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mediaImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const cursorBadgeRef = useRef<HTMLDivElement>(null);

  // Zero-Allocation Scroll-Reactive Archive Hover Reel Refs
  const archiveSectionRef = useRef<HTMLDivElement>(null);
  const archiveListRef = useRef<HTMLDivElement>(null);
  const archiveRowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const archiveStagePosRef = useRef<HTMLDivElement>(null);
  const archiveStageInnerRef = useRef<HTMLDivElement>(null);
  const archiveReelTrackRef = useRef<HTMLDivElement>(null);
  const archiveOrbPosRef = useRef<HTMLDivElement>(null);
  const archiveOrbInnerRef = useRef<HTMLDivElement>(null);
  const archiveOrbLabelRef = useRef<HTMLSpanElement>(null);

  const archivePointerRef = useRef({ x: -9999, y: -9999, hasMoved: false });
  const activeArchiveIdxRef = useRef(-1);
  const isFinePointerRef = useRef(true);
  const modalOpenRef = useRef(modalOpen);
  const archiveVisibleRef = useRef(true);

  const archiveQuickRef = useRef<{
    stageX: ((v: number) => void) | null;
    stageY: ((v: number) => void) | null;
    orbX: ((v: number) => void) | null;
    orbY: ((v: number) => void) | null;
    labelX: ((v: number) => void) | null;
    labelY: ((v: number) => void) | null;
  }>({
    stageX: null,
    stageY: null,
    orbX: null,
    orbY: null,
    labelX: null,
    labelY: null,
  });

  // Exact GPU-Driven Horizontal Bar Refs (ZERO CSS transition interference)
  const scrubTrackRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const progressDotRef = useRef<HTMLDivElement>(null);
  const scrubbingBarRef = useRef(false);

  const [xrayMap, setXrayMap] = useState<Record<string, boolean>>({});
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [cursorVisible, setCursorVisible] = useState(false);
  const [cursorPressed, setCursorPressed] = useState(false);
  const [activeReelIdx, setActiveReelIdx] = useState(0);
  const activeReelIdxRef = useRef(0);

  const liquidPointerRef = useRef({ nx: 0.5, ny: 0.5, vel: 0, lastX: 0, lastY: 0 });
  const cursorTargetRef = useRef({ x: 0, y: 0, cx: 0, cy: 0 });
  const worksVisibleRef = useRef(false);

  const activeProject = FEATURED_PROJECTS[activeReelIdx] ?? FEATURED_PROJECTS[0];
  const activeTheme = activeProject.theme;
  const isLightStage = activeTheme.polarity === 'light';

  useEffect(() => {
    modalOpenRef.current = modalOpen;
    if (modalOpen) {
      setCursorVisible(false);
      // Force hide Archive preview cleanly when a case modal opens
      if (activeArchiveIdxRef.current !== -1) {
        activeArchiveIdxRef.current = -1;
        if (archiveStageInnerRef.current) {
          archiveStageInnerRef.current.style.opacity = '0';
          archiveStageInnerRef.current.style.transform = 'translate(-50%, -50%) scale(0)';
        }
        if (archiveOrbInnerRef.current) {
          archiveOrbInnerRef.current.style.opacity = '0';
          archiveOrbInnerRef.current.style.transform = 'translate(-50%, -50%) scale(0)';
        }
        archiveRowRefs.current.forEach((row) => {
          if (!row) return;
          row.dataset.hovered = 'false';
          row.dataset.dimmed = 'false';
        });
      }
    }
  }, [modalOpen]);

  useEffect(() => {
    onActiveThemeChange?.(activeTheme);
  }, [activeTheme, onActiveThemeChange]);

  // Preload & Async-Decode All Archive Images After Idle (Zero Main-Thread Decode Stutters)
  useEffect(() => {
    const decodeAll = () => {
      PORTFOLIO_DATA.projects.forEach((p) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = p.image;
        img.decode?.().catch(() => {});
      });
    };

    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(decodeAll, { timeout: 2600 });
      return () => w.cancelIdleCallback?.(id);
    }
    const tid = window.setTimeout(decodeAll, 2100);
    return () => window.clearTimeout(tid);
  }, []);

  // Pinned Horizontal Cinema Showcase on Desktop (>= 1024px)
  useEffect(() => {
    const pinEl = pinSectionRef.current;
    const trackEl = trackRef.current;
    if (!pinEl || !trackEl) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const getDistance = () => Math.max(0, trackEl.scrollWidth - window.innerWidth);

      const tween = gsap.to(trackEl, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinEl,
          start: 'top top',
          end: () => `+=${Math.max(1600, getDistance() * 1.15)}`,
          pin: true,
          anticipatePin: 1,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = Math.min(1, Math.max(0, self.progress));

            if (progressFillRef.current) {
              progressFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
              progressFillRef.current.dataset.progress = p.toFixed(4);
            }
            if (progressDotRef.current) {
              progressDotRef.current.style.left = `${(p * 100).toFixed(2)}%`;
            }

            const approxIdx = Math.min(
              FEATURED_PROJECTS.length - 1,
              Math.max(0, Math.round(p * (FEATURED_PROJECTS.length - 1)))
            );
            if (approxIdx !== activeReelIdxRef.current) {
              activeReelIdxRef.current = approxIdx;
              setActiveReelIdx(approxIdx);
            }

            mediaImgRefs.current.forEach((img, i) => {
              if (!img) return;
              const centerP = i / Math.max(1, FEATURED_PROJECTS.length - 1);
              const shift = (centerP - p) * 24;
              img.style.transform = `scale(1.05) translate3d(${shift.toFixed(1)}px, 0, 0)`;
            });
          },
        },
      });
      stRef.current = tween.scrollTrigger ?? null;
    });

    mm.add('(max-width: 1023px)', () => {
      cardRefs.current.forEach((el) => {
        if (!el) return;
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
            },
          }
        );
      });
    });

    return () => {
      stRef.current = null;
      mm.revert();
    };
  }, []);

  // Horizontal Progress Bar Drag & Click Scrubbing
  useEffect(() => {
    const scrubTrack = (clientX: number, immediate: boolean) => {
      const track = scrubTrackRef.current;
      const st = stRef.current;
      if (!track || !st) return;
      const r = track.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - r.left) / Math.max(1, r.width)));
      const targetY = st.start + ratio * (st.end - st.start);
      if (onScrollToY) onScrollToY(targetY, immediate);
      else window.scrollTo({ top: targetY, behavior: immediate ? 'auto' : 'smooth' });
    };

    const onMove = (e: PointerEvent) => {
      if (!scrubbingBarRef.current) return;
      scrubTrack(e.clientX, true);
    };

    const onUp = () => {
      scrubbingBarRef.current = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [onScrollToY]);

  // Multi-Speed GPU GSAP quickTo Springs + Scroll-Reactive Hit-Testing (`syncHoverFromPointer`)
  const applyArchiveIndex = useCallback((hitIndex: number, pointerX: number, pointerY: number) => {
    const stageInner = archiveStageInnerRef.current;
    const orbInner = archiveOrbInnerRef.current;
    const stagePos = archiveStagePosRef.current;
    const orbPos = archiveOrbPosRef.current;
    const trackEl = archiveReelTrackRef.current;
    const q = archiveQuickRef.current;

    if (hitIndex === -1) {
      if (activeArchiveIdxRef.current !== -1) {
        activeArchiveIdxRef.current = -1;
        if (stageInner) {
          stageInner.style.opacity = '0';
          stageInner.style.transform = 'translate(-50%, -50%) scale(0)';
        }
        if (orbInner) {
          orbInner.style.opacity = '0';
          orbInner.style.transform = 'translate(-50%, -50%) scale(0)';
        }
        archiveRowRefs.current.forEach((row) => {
          if (!row) return;
          row.dataset.hovered = 'false';
          row.dataset.dimmed = 'false';
        });
      }
      return;
    }

    const wasClosed = activeArchiveIdxRef.current === -1;
    if (wasClosed) {
      if (stagePos) gsap.set(stagePos, { x: pointerX, y: pointerY });
      if (orbPos) gsap.set(orbPos, { x: pointerX, y: pointerY });
      if (stageInner) {
        stageInner.style.opacity = '1';
        stageInner.style.transform = 'translate(-50%, -50%) scale(1)';
      }
      if (orbInner) {
        orbInner.style.opacity = '1';
        orbInner.style.transform = 'translate(-50%, -50%) scale(1)';
      }
    }

    q.stageX?.(pointerX);
    q.stageY?.(pointerY);
    q.orbX?.(pointerX);
    q.orbY?.(pointerY);
    q.labelX?.(((pointerX / Math.max(1, window.innerWidth)) - 0.5) * 12);
    q.labelY?.(((pointerY / Math.max(1, window.innerHeight)) - 0.5) * 12);

    if (hitIndex !== activeArchiveIdxRef.current) {
      activeArchiveIdxRef.current = hitIndex;

      if (trackEl) {
        trackEl.dataset.activeIndex = String(hitIndex);
        gsap.to(trackEl, {
          yPercent: -hitIndex * 100,
          duration: 0.52,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }

      archiveRowRefs.current.forEach((row, i) => {
        if (!row) return;
        row.dataset.hovered = i === hitIndex ? 'true' : 'false';
        row.dataset.dimmed = i !== hitIndex ? 'true' : 'false';
      });
    }
  }, []);

  const syncHoverFromPointer = useCallback(() => {
    if (!isFinePointerRef.current || modalOpenRef.current || !archivePointerRef.current.hasMoved) {
      applyArchiveIndex(-1, 0, 0);
      return;
    }

    const listEl = archiveListRef.current;
    if (!listEl) return;

    const { x, y } = archivePointerRef.current;
    const listRect = listEl.getBoundingClientRect();

    if (
      x < listRect.left ||
      x > listRect.right ||
      y < listRect.top ||
      y > listRect.bottom
    ) {
      applyArchiveIndex(-1, x, y);
      return;
    }

    let hitIndex = -1;
    const rows = archiveRowRefs.current;
    for (let i = 0; i < rows.length; i++) {
      const rEl = rows[i];
      if (!rEl) continue;
      const r = rEl.getBoundingClientRect();
      if (y >= r.top && y <= r.bottom) {
        hitIndex = i;
        break;
      }
    }

    applyArchiveIndex(hitIndex, x, y);
  }, [applyArchiveIndex]);

  // Wire Archive QuickTo Springs, Global Pointer Listener & Scroll-Tick Synchronization
  useEffect(() => {
    isFinePointerRef.current = window.matchMedia('(pointer: fine)').matches;

    const stageEl = archiveStagePosRef.current;
    const orbEl = archiveOrbPosRef.current;
    const labelEl = archiveOrbLabelRef.current;

    if (stageEl) {
      archiveQuickRef.current.stageX = gsap.quickTo(stageEl, 'x', {
        duration: 0.68,
        ease: 'power3',
      });
      archiveQuickRef.current.stageY = gsap.quickTo(stageEl, 'y', {
        duration: 0.68,
        ease: 'power3',
      });
    }
    if (orbEl) {
      archiveQuickRef.current.orbX = gsap.quickTo(orbEl, 'x', {
        duration: 0.32,
        ease: 'power3',
      });
      archiveQuickRef.current.orbY = gsap.quickTo(orbEl, 'y', {
        duration: 0.32,
        ease: 'power3',
      });
    }
    if (labelEl) {
      archiveQuickRef.current.labelX = gsap.quickTo(labelEl, 'x', {
        duration: 0.24,
        ease: 'power3',
      });
      archiveQuickRef.current.labelY = gsap.quickTo(labelEl, 'y', {
        duration: 0.24,
        ease: 'power3',
      });
    }

    let ioArchive: IntersectionObserver | null = null;
    if (archiveSectionRef.current && 'IntersectionObserver' in window) {
      ioArchive = new IntersectionObserver(
        (entries) => {
          archiveVisibleRef.current = entries[0]?.isIntersecting ?? true;
          if (!archiveVisibleRef.current && activeArchiveIdxRef.current !== -1) {
            applyArchiveIndex(-1, 0, 0);
          }
        },
        { rootMargin: '150px 0px', threshold: 0.01 }
      );
      ioArchive.observe(archiveSectionRef.current);
    }

    const onGlobalPointerMove = (e: PointerEvent) => {
      if (!isFinePointerRef.current) return;
      archivePointerRef.current.x = e.clientX;
      archivePointerRef.current.y = e.clientY;
      archivePointerRef.current.hasMoved = true;
      if (archiveVisibleRef.current || activeArchiveIdxRef.current !== -1) {
        syncHoverFromPointer();
      }
    };

    const unsubScroll = subscribeScroll(() => {
      if (archiveVisibleRef.current || activeArchiveIdxRef.current !== -1) {
        syncHoverFromPointer();
      }
    });

    const onWindowBlur = () => applyArchiveIndex(-1, 0, 0);

    window.addEventListener('pointermove', onGlobalPointerMove, { passive: true });
    window.addEventListener('blur', onWindowBlur);

    return () => {
      unsubScroll();
      ioArchive?.disconnect();
      window.removeEventListener('pointermove', onGlobalPointerMove);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [subscribeScroll, syncHoverFromPointer, applyArchiveIndex]);

  // Viewport-Gated Velocity Bend + Works Cursor Inspect Badge
  useEffect(() => {
    let ioWorks: IntersectionObserver | null = null;
    if (pinSectionRef.current && 'IntersectionObserver' in window) {
      ioWorks = new IntersectionObserver(
        (entries) => {
          worksVisibleRef.current = entries[0]?.isIntersecting ?? false;
          if (!worksVisibleRef.current) setCursorVisible(false);
        },
        { rootMargin: '150px 0px', threshold: 0.01 }
      );
      ioWorks.observe(pinSectionRef.current);
    }

    let rafId = 0;
    let smoothVel = 0;
    let wasAtRest = true;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!worksVisibleRef.current) return;

      const rawVel = velocityRef.current || 0;
      smoothVel += (rawVel - smoothVel) * 0.14;

      if (Math.abs(smoothVel) < 0.008) {
        if (!wasAtRest) {
          wasAtRest = true;
          cardRefs.current.forEach((card) => {
            if (card) card.style.transform = '';
          });
        }
      } else if (window.innerWidth >= 1024) {
        wasAtRest = false;
        const skew = Math.max(-2.2, Math.min(2.2, smoothVel * -0.15));
        const rotY = Math.max(-2.4, Math.min(2.4, smoothVel * -0.18));
        cardRefs.current.forEach((card) => {
          if (card) {
            card.style.transform = `perspective(1200px) skewX(${skew.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
          }
        });
      }

      const c = cursorTargetRef.current;
      c.cx += (c.x - c.cx) * 0.22;
      c.cy += (c.y - c.cy) * 0.22;
      if (cursorBadgeRef.current) {
        cursorBadgeRef.current.style.transform = `translate3d(${(c.cx + 16).toFixed(1)}px, ${(c.cy - 20).toFixed(1)}px, 0)`;
      }

      liquidPointerRef.current.vel *= 0.88;
    };

    rafId = requestAnimationFrame(tick);
    const hideOnBlur = () => setCursorVisible(false);
    window.addEventListener('blur', hideOnBlur);

    return () => {
      ioWorks?.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('blur', hideOnBlur);
    };
  }, [velocityRef]);

  const toggleXray = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setXrayMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const jumpToProjectIdx = (idx: number) => {
    const clampedIdx = Math.min(FEATURED_PROJECTS.length - 1, Math.max(0, idx));
    activeReelIdxRef.current = clampedIdx;
    setActiveReelIdx(clampedIdx);
    const st = stRef.current;
    if (st && window.innerWidth >= 1024) {
      const ratio = clampedIdx / Math.max(1, FEATURED_PROJECTS.length - 1);
      const targetY = st.start + (st.end - st.start) * ratio;
      if (onScrollToY) onScrollToY(targetY, false);
      else window.scrollTo({ top: targetY, behavior: 'smooth' });
      return;
    }
    cardRefs.current[clampedIdx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleBarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    scrubbingBarRef.current = true;
    const st = stRef.current;
    if (!st) return;
    const r = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
    const targetY = st.start + ratio * (st.end - st.start);
    if (onScrollToY) onScrollToY(targetY, false);
    else window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const fgPrimary = isLightStage ? '#141312' : '#F4EFE6';
  const fgSecondary = isLightStage ? '#5C5852' : '#B5AFA4';
  const hairline = isLightStage ? 'rgba(20,19,18,0.16)' : 'rgba(244,239,230,0.16)';

  return (
    <section id="work" className="relative">
      {/* Portal-Mounted Fluid Cursor Inspect Badge */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="pointer-events-none fixed inset-0 z-[120] hidden lg:block">
            <div
              id="work-inspect-cursor"
              ref={cursorBadgeRef}
              aria-hidden="true"
              className={`inline-flex items-center gap-1.5 rounded-full backdrop-blur-md border px-3.5 py-1.5 text-xs font-medium shadow-xl transition-[opacity,transform] duration-150 ${
                cursorVisible ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                backgroundColor: `${activeTheme.accent}E6`,
                borderColor: 'rgba(255,255,255,0.35)',
                color: '#FFFFFF',
                scale: cursorPressed ? '0.88' : '1',
              }}
            >
              <span>Inspect</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </div>
          </div>,
          document.body
        )}

      {/* ========================================================================
          SECTION 6 — SELECTED WORKS (GPU-LAYERED COLOR CROSSFADE + SYNCED BAR)
      ======================================================================== */}
      <div
        id="selected-builds-stage"
        ref={pinSectionRef}
        className="relative lg:h-dvh lg:flex lg:flex-col lg:justify-between overflow-hidden pt-[72px] md:pt-20 pb-5"
        style={{ backgroundColor: FEATURED_PROJECTS[0]?.theme.bg ?? '#EFECE4', color: fgPrimary }}
      >
        {/* Dedicated Hardware-Accelerated Ambient Color Planes (Opacity Crossfade Only) */}
        {FEATURED_PROJECTS.map((proj, idx) => (
          <div
            key={proj.id}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out will-change-[opacity]"
            style={{
              backgroundColor: proj.theme.bg,
              opacity: idx === activeReelIdx ? 1 : 0,
            }}
          />
        ))}

        {/* Clean Razor-Sharp Header (Just Selected Works + 01 / 06 tabular counter) */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 md:px-14 lg:pr-24 shrink-0 pb-3 flex items-baseline justify-between gap-4">
          <h2 className="font-serif text-3xl sm:text-4xl tracking-[-0.02em]" style={{ color: fgPrimary }}>
            Selected Works
          </h2>
          <span className="text-sm tabular-nums font-medium" style={{ color: fgSecondary }}>
            {(activeReelIdx + 1).toString().padStart(2, '0')} /{' '}
            {FEATURED_PROJECTS.length.toString().padStart(2, '0')}
          </span>
        </div>

        {/* Horizontal Gallery Track */}
        <div className="relative z-10 lg:flex-1 lg:min-h-0 lg:flex lg:items-center">
          <div
            ref={trackRef}
            onMouseMove={(e) => {
              cursorTargetRef.current.x = e.clientX;
              cursorTargetRef.current.y = e.clientY;
            }}
            onMouseDown={() => setCursorPressed(true)}
            onMouseUp={() => setCursorPressed(false)}
            className="flex flex-col lg:flex-row gap-12 lg:gap-16 pl-6 md:pl-14 lg:pl-[max(3.5rem,7vw)] pr-6 md:pr-14 lg:pr-24 lg:h-full lg:max-h-[min(560px,calc(100dvh-215px))] lg:w-max items-stretch"
          >
            {FEATURED_PROJECTS.map((project, idx) => {
              const isXray = Boolean(xrayMap[project.id]);
              const isCentered = idx === activeReelIdx;
              const isHighlighted =
                highlightedLibrary && project.libraries.includes(highlightedLibrary);
              const isMediaHovered = hoveredIdx === idx && !isXray;
              const slideTheme = project.theme;
              const slideLight = slideTheme.polarity === 'light';
              const slideInk = slideLight ? '#141312' : '#F4EFE6';
              const slideMuted = slideLight ? '#5C5852' : '#B5AFA4';

              return (
                <article
                  key={project.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  onClick={() => {
                    onOpenProject(project);
                  }}
                  style={{ color: fgPrimary }}
                  className={`featured-build-card group relative w-full lg:w-[min(68vw,820px)] lg:h-full flex flex-col justify-between shrink-0 cursor-pointer transition-opacity duration-300 ${
                    isCentered ? 'lg:opacity-100' : 'lg:opacity-55'
                  }`}
                >
                  {/* Sculpted 3D-Tilt & WebGL Refraction Frame */}
                  <div
                    ref={(el) => {
                      mediaWrapRefs.current[idx] = el;
                    }}
                    onMouseEnter={() => {
                      setCursorVisible(true);
                      setHoveredIdx(idx);
                    }}
                    onMouseLeave={() => {
                      setCursorVisible(false);
                      setHoveredIdx((prev) => (prev === idx ? null : prev));
                      const wrap = mediaWrapRefs.current[idx];
                      if (wrap) {
                        wrap.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
                      }
                    }}
                    onMouseMove={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      const nx = (e.clientX - r.left) / Math.max(1, r.width);
                      const ny = (e.clientY - r.top) / Math.max(1, r.height);
                      const dx = nx - liquidPointerRef.current.lastX;
                      const dy = ny - liquidPointerRef.current.lastY;
                      liquidPointerRef.current.lastX = nx;
                      liquidPointerRef.current.lastY = ny;
                      liquidPointerRef.current.nx = nx;
                      liquidPointerRef.current.ny = ny;
                      liquidPointerRef.current.vel = Math.min(1.5, Math.hypot(dx, dy) * 35);

                      e.currentTarget.style.transform = `perspective(1100px) rotateY(${((nx - 0.5) * 6).toFixed(2)}deg) rotateX(${((ny - 0.5) * -6).toFixed(2)}deg)`;
                    }}
                    className={`relative flex-1 min-h-[160px] max-h-[48vh] mb-4 rounded-sm overflow-hidden bg-black/20 transition-transform duration-200 ease-out will-change-transform ${
                      isHighlighted ? 'ring-2 ring-[#C83E2B]' : ''
                    }`}
                  >
                    <img
                      ref={(el) => {
                        mediaImgRefs.current[idx] = el;
                      }}
                      src={project.image}
                      alt={project.title}
                      decoding="async"
                      className={`h-full w-full object-cover object-top transition-opacity duration-300 will-change-transform ${
                        isXray ? 'opacity-10 blur-sm' : 'opacity-100'
                      }`}
                    />

                    {isMediaHovered && (
                      <LiquidProjectCanvas
                        imageSrc={project.image}
                        pointerPosRef={liquidPointerRef}
                      />
                    )}

                    {/* Animated 3-Layer SVG System Architecture Blueprint Peel */}
                    <div
                      className={`absolute inset-0 z-10 p-6 sm:p-8 flex flex-col justify-between transition-opacity duration-300 ${
                        isXray ? 'opacity-100' : 'opacity-0 pointer-events-none'
                      }`}
                      style={{
                        backgroundColor: slideLight
                          ? 'rgba(239, 236, 228, 0.94)'
                          : 'rgba(11, 11, 13, 0.92)',
                        color: slideInk,
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-serif italic text-xl" style={{ color: slideTheme.accent }}>
                          System Architecture
                        </p>
                        <span className="text-xs" style={{ color: slideMuted }}>
                          {project.role}
                        </span>
                      </div>

                      <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-6 my-auto">
                        <svg
                          viewBox="0 0 600 12"
                          aria-hidden="true"
                          className="hidden sm:block pointer-events-none absolute -top-5 left-0 right-0 w-full h-3 opacity-60"
                        >
                          <line
                            x1="30"
                            y1="6"
                            x2="570"
                            y2="6"
                            stroke={slideTheme.accent}
                            strokeWidth="1.5"
                            strokeDasharray="6 6"
                          />
                        </svg>

                        <div className="border-l-2 pl-3.5" style={{ borderColor: slideTheme.accent }}>
                          <p className="text-xs mb-1" style={{ color: slideMuted }}>
                            Interface
                          </p>
                          <p className="text-sm font-medium leading-relaxed">
                            {project.architecture.interface}
                          </p>
                        </div>

                        <div className="border-l-2 pl-3.5" style={{ borderColor: hairline }}>
                          <p className="text-xs mb-1" style={{ color: slideMuted }}>
                            Logic &amp; Pipeline
                          </p>
                          <p className="text-sm font-medium leading-relaxed">
                            {project.architecture.logic}
                          </p>
                        </div>

                        <div className="border-l-2 pl-3.5" style={{ borderColor: hairline }}>
                          <p className="text-xs mb-1" style={{ color: slideMuted }}>
                            Infrastructure
                          </p>
                          <p className="text-sm font-medium leading-relaxed">
                            {project.architecture.infrastructure}
                          </p>
                        </div>
                      </div>

                      <p className="text-xs" style={{ color: slideMuted }}>
                        {project.libraries.join(' · ')}
                      </p>
                    </div>
                  </div>

                  {/* Clean Typographic Metadata Band Synced to Active Stage Polarity */}
                  <div className="shrink-0 space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <h3
                        className="font-serif text-3xl sm:text-4xl leading-none tracking-[-0.02em]"
                        style={{ color: fgPrimary }}
                      >
                        {project.title}
                      </h3>

                      <div className="flex items-center gap-4 text-xs sm:text-sm font-medium">
                        <button
                          type="button"
                          onClick={(e) => toggleXray(project.id, e)}
                          className="rounded-full border px-3 py-0.5 text-xs transition-colors"
                          style={
                            isXray
                              ? {
                                  backgroundColor: activeTheme.accent,
                                  borderColor: activeTheme.accent,
                                  color: '#FFFFFF',
                                }
                              : {
                                  borderColor: hairline,
                                  color: fgSecondary,
                                }
                          }
                        >
                          {isXray ? 'Visual' : 'X-Ray'}
                        </button>

                        <span
                          className="editorial-link pb-0.5"
                          style={{ color: isCentered ? slideTheme.accent : activeTheme.accent }}
                        >
                          <span>Read case study</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <p className="text-sm truncate max-w-xl" style={{ color: fgSecondary }}>
                        {project.tagline}
                      </p>
                      <span className="text-xs" style={{ color: fgSecondary }}>
                        {project.libraries.slice(0, 4).join(' · ')}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Bottom Scrubber Bar */}
        <div className="relative z-10 hidden lg:flex mx-auto w-full max-w-[1440px] px-6 md:px-14 lg:pr-24 shrink-0 pt-3 items-center justify-between gap-4">
          <div className="flex flex-nowrap items-center gap-5 xl:gap-7 text-xs font-medium whitespace-nowrap">
            {FEATURED_PROJECTS.map((proj, idx) => {
              const active = idx === activeReelIdx;
              const selectorLabel = proj.shortTitle ?? proj.title;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => jumpToProjectIdx(idx)}
                  className="relative inline-flex items-center gap-2 py-1 shrink-0 transition-opacity duration-200"
                  style={{
                    color: active ? fgPrimary : fgSecondary,
                    opacity: active ? 1 : 0.65,
                  }}
                >
                  {active && (
                    <span
                      className="h-1.5 w-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: activeTheme.accent }}
                    />
                  )}
                  <span>{selectorLabel}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 bottom-0 h-[1.5px]"
                      style={{ backgroundColor: activeTheme.accent }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Prev / Next Steppers + GPU-Synced Horizontal Track */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              aria-label="Previous featured project"
              disabled={activeReelIdx === 0}
              onClick={() => jumpToProjectIdx(activeReelIdx - 1)}
              className="p-1 rounded-full transition-opacity disabled:opacity-25 hover:opacity-100 opacity-75"
              style={{ color: fgPrimary }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              id="selected-works-scrub-track"
              ref={scrubTrackRef}
              onPointerDown={handleBarPointerDown}
              role="slider"
              aria-label="Horizontal project scrub bar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round((activeReelIdx / Math.max(1, FEATURED_PROJECTS.length - 1)) * 100)}
              tabIndex={0}
              className="relative w-28 xl:w-36 h-5 flex items-center cursor-ew-resize group"
            >
              <div
                className="relative w-full h-[2px] rounded-full"
                style={{ backgroundColor: hairline }}
              >
                <div
                  id="selected-works-progress-fill"
                  ref={progressFillRef}
                  data-progress="0.0000"
                  className="h-full w-full origin-left rounded-full will-change-transform"
                  style={{
                    transform: 'scaleX(0)',
                    backgroundColor: activeTheme.accent,
                  }}
                />
                <div
                  ref={progressDotRef}
                  aria-hidden="true"
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-2 w-2 rounded-full transition-transform group-hover:scale-125"
                  style={{
                    left: '0%',
                    backgroundColor: activeTheme.accent,
                    boxShadow: `0 0 8px ${activeTheme.accent}AA`,
                  }}
                />
              </div>
            </div>

            <button
              type="button"
              aria-label="Next featured project"
              disabled={activeReelIdx === FEATURED_PROJECTS.length - 1}
              onClick={() => jumpToProjectIdx(activeReelIdx + 1)}
              className="p-1 rounded-full transition-opacity disabled:opacity-25 hover:opacity-100 opacity-75"
              style={{ color: fgPrimary }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================
          SECTION 7 — SCROLL-REACTIVE SELECTED ARCHIVE (ZERO RE-RENDER REEL)
      ======================================================================== */}
      {typeof document !== 'undefined' &&
        createPortal(
          <>
            <div
              ref={archiveStagePosRef}
              aria-hidden="true"
              className="pointer-events-none fixed top-0 left-0 z-[110] hidden lg:block will-change-transform"
            >
              <div
                id="archive-floating-stage"
                ref={archiveStageInnerRef}
                className="overflow-hidden rounded-md border border-white/15 shadow-[0_32px_72px_rgba(0,0,0,0.45)] transition-[transform,opacity] duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  width: '400px',
                  height: '320px',
                  transform: 'translate(-50%, -50%) scale(0)',
                  opacity: 0,
                }}
              >
                <div
                  id="archive-reel-track"
                  ref={archiveReelTrackRef}
                  data-active-index="-1"
                  className="h-full w-full will-change-transform"
                >
                  {PORTFOLIO_DATA.projects.map((proj) => {
                    const palette = ARCHIVE_MATTE_BG[proj.id] ?? { bg: '#151518', tagLight: false };
                    return (
                      <div
                        key={proj.id}
                        className="h-full w-full p-5 flex flex-col justify-between"
                        style={{ backgroundColor: palette.bg }}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-[10px] font-medium tracking-[0.06em] uppercase tabular-nums ${
                              palette.tagLight ? 'text-[#141312]/70' : 'text-[#F4F0E8]/70'
                            }`}
                          >
                            {proj.title} · {proj.year}
                          </span>
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: proj.theme.accent }}
                          />
                        </div>

                        <div className="my-auto overflow-hidden rounded-sm shadow-[0_12px_28px_rgba(0,0,0,0.38)] bg-black/25">
                          <img
                            src={proj.image}
                            alt=""
                            decoding="async"
                            loading="eager"
                            className="aspect-[16/10] w-full object-cover object-top"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div
              ref={archiveOrbPosRef}
              aria-hidden="true"
              className="pointer-events-none fixed top-0 left-0 z-[115] hidden lg:block will-change-transform"
            >
              <div
                id="archive-view-orb"
                ref={archiveOrbInnerRef}
                className="flex h-[76px] w-[76px] items-center justify-center rounded-full bg-[#C83E2B] text-[#FAF6F0] shadow-[0_14px_34px_rgba(200,62,43,0.45)] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: 'translate(-50%, -50%) scale(0)',
                  opacity: 0,
                }}
              >
                <span
                  ref={archiveOrbLabelRef}
                  className="inline-flex items-center gap-0.5 text-xs font-medium tracking-[-0.01em] will-change-transform"
                >
                  <span>View</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </>,
          document.body
        )}

      <div
        id="archive"
        ref={archiveSectionRef}
        className="section-contain relative bg-[#F6F3EC] text-[#141312] scroll-mt-24"
      >
        <div className="mx-auto max-w-[1440px] px-6 md:px-14 lg:pr-20 pt-24 md:pt-28 pb-24 sm:pb-28">
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-10">
            <h3 className="font-serif text-4xl sm:text-5xl tracking-[-0.02em] text-[#141312]">
              Selected Archive
            </h3>

            {highlightedLibrary && (
              <button
                type="button"
                onClick={() => {
                  onClearLibraryFilter();
                }}
                className="inline-flex items-center gap-1.5 text-sm text-[#C83E2B] hover:opacity-80"
              >
                <span>Filtered by {highlightedLibrary} · Clear</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div ref={archiveListRef} className="border-b border-black/12">
            {PORTFOLIO_DATA.projects.map((project, rowIdx) => {
              const matchesLib =
                highlightedLibrary && project.libraries.includes(highlightedLibrary);

              return (
                <div
                  key={project.id}
                  ref={(el) => {
                    archiveRowRefs.current[rowIdx] = el;
                  }}
                  role="button"
                  tabIndex={0}
                  data-hovered="false"
                  data-dimmed="false"
                  onFocus={() => applyArchiveIndex(rowIdx, window.innerWidth * 0.5, window.innerHeight * 0.5)}
                  onBlur={() => applyArchiveIndex(-1, 0, 0)}
                  onClick={() => {
                    onOpenProject(project);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenProject(project);
                    }
                  }}
                  className="archive-row border-t border-black/12 py-8 md:py-10 cursor-pointer focus:outline-none"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
                    {/* Left: Index Numeral + Spacious Display Sans Title */}
                    <div className="archive-row-left flex items-baseline gap-4 md:gap-6 min-w-0">
                      <span className="text-xs font-medium tabular-nums text-[#78736C] shrink-0">
                        {project.index}
                      </span>
                      {matchesLib && (
                        <span
                          className="h-1.5 w-1.5 rounded-full shrink-0 self-center"
                          style={{ backgroundColor: '#C83E2B' }}
                        />
                      )}
                      <h4 className="font-display font-semibold text-[clamp(1.85rem,3.3vw,3.05rem)] leading-[1.08] tracking-[-0.03em] text-[#141312] overflow-visible">
                        {project.title}
                      </h4>
                    </div>

                    {/* Right: Discipline & Stack Summary + Year */}
                    <div className="archive-row-right flex items-baseline gap-5 text-sm text-[#5C5852] sm:text-right shrink-0 sm:whitespace-nowrap">
                      <span>
                        {project.role} · {project.libraries.slice(0, 3).join(' · ')}
                      </span>
                      <span className="tabular-nums text-xs text-[#78736C] shrink-0">
                        {project.year}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
