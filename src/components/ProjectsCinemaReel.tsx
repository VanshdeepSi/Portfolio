import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { PORTFOLIO_DATA, PortfolioProject, ProjectTheme } from '../data/portfolio';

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

interface MobileChromaticPalette {
  bg: string;
  accent: string;
  ink: string;
  muted: string;
  hairline: string;
  isLight: boolean;
}

function getMobileChromaticCard(id: string, theme: ProjectTheme): MobileChromaticPalette {
  switch (id) {
    case 'thapar-elc':
      return {
        bg: '#F0EFEA',
        accent: '#1D4ED8',
        ink: '#141312',
        muted: '#5C5852',
        hairline: 'rgba(20,19,18,0.16)',
        isLight: true,
      };
    case 'car-planet':
      return {
        bg: '#111317',
        accent: '#E11D48',
        ink: '#F4F0E8',
        muted: '#B5AFA4',
        hairline: 'rgba(244,240,232,0.16)',
        isLight: false,
      };
    case 'the-mentalist':
      return {
        bg: '#120F16',
        accent: '#E25B45',
        ink: '#F4F0E8',
        muted: '#B8AFC2',
        hairline: 'rgba(244,240,232,0.16)',
        isLight: false,
      };
    case 'meridian':
      return {
        bg: '#130F0B',
        accent: '#D4A359',
        ink: '#F4EFE6',
        muted: '#C2B7A3',
        hairline: 'rgba(244,239,230,0.16)',
        isLight: false,
      };
    case 'bhurakshak':
      return {
        bg: '#0C1614',
        accent: '#10B981',
        ink: '#F4EFE6',
        muted: '#A9C2BC',
        hairline: 'rgba(244,239,230,0.16)',
        isLight: false,
      };
    case 'tata-steel-crack-detection':
      return {
        bg: '#10141A',
        accent: '#F59E0B',
        ink: '#F4EFE6',
        muted: '#B3BAC6',
        hairline: 'rgba(244,239,230,0.16)',
        isLight: false,
      };
    default:
      return {
        bg: theme.bg,
        accent: theme.accent,
        ink: theme.polarity === 'light' ? '#141312' : '#F4EFE6',
        muted: theme.polarity === 'light' ? '#5C5852' : '#B5AFA4',
        hairline: theme.polarity === 'light' ? 'rgba(20,19,18,0.16)' : 'rgba(244,239,230,0.16)',
        isLight: theme.polarity === 'light',
      };
  }
}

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
  const mobileSentinelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mediaWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mediaSheenRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mediaImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const cursorBadgeRef = useRef<HTMLDivElement>(null);
  const cursorInnerRef = useRef<HTMLDivElement>(null);
  const cursorQuickRef = useRef<{
    x: ((v: number) => void) | null;
    y: ((v: number) => void) | null;
  }>({ x: null, y: null });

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
  const [cursorPressed, setCursorPressed] = useState(false);
  const [activeReelIdx, setActiveReelIdx] = useState(0);
  const activeReelIdxRef = useRef(0);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [mobileArchiveIdx, setMobileArchiveIdx] = useState(0);
  const mobileArchiveIdxRef = useRef(0);

  const worksVisibleRef = useRef(false);

  const snapOpenInspectCursor = useCallback((clientX: number, clientY: number) => {
    const badge = cursorBadgeRef.current;
    const inner = cursorInnerRef.current;
    if (badge) {
      gsap.set(badge, { x: clientX, y: clientY, xPercent: -50, yPercent: -50 });
    }
    if (inner) {
      gsap.fromTo(
        inner,
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.2, ease: 'power3.out', overwrite: 'auto' }
      );
    }
  }, []);

  const moveInspectCursor = useCallback((clientX: number, clientY: number) => {
    cursorQuickRef.current.x?.(clientX);
    cursorQuickRef.current.y?.(clientY);
  }, []);

  const closeInspectCursor = useCallback(() => {
    const inner = cursorInnerRef.current;
    if (inner) {
      gsap.to(inner, { scale: 0, opacity: 0, duration: 0.16, ease: 'power2.in', overwrite: 'auto' });
    }
  }, []);

  const activeProject = FEATURED_PROJECTS[activeReelIdx] ?? FEATURED_PROJECTS[0];
  const activeTheme = activeProject.theme;
  const isLightStage = activeTheme.polarity === 'light';

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    modalOpenRef.current = modalOpen;
    if (modalOpen) {
      closeInspectCursor();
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

  // Eagerly Pre-Decode All Project Images Immediately After Mount (Zero Black Flash Mid-Scroll)
  useEffect(() => {
    PORTFOLIO_DATA.projects.forEach((p) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = p.image;
      img.decode?.().catch(() => {});
    });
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
          fastScrollEnd: true,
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
      cardRefs.current.forEach((el, idx) => {
        const sentinel = mobileSentinelRefs.current[idx] ?? el;
        if (!el || !sentinel) return;

        // 100% solid opaque transform-only stack entrance (never fade opacity over a sticky card underneath)
        gsap.set(el, { opacity: 1 });
        gsap.fromTo(
          el,
          { scale: 0.96, y: 24 },
          {
            scale: 1,
            y: 0,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sentinel,
              start: 'top 88%',
              end: 'top 62%',
              scrub: true,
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

      // Mobile (< 1024px) Selected Works Live 01 / 06 Counter (Center-Distance Across Natural Slots) + Selected Archive Spotlight
      if (window.innerWidth < 1024) {
        const targetCenterY = window.innerHeight * 0.48;
        let nextMCard = activeReelIdxRef.current;
        let bestCardDist = Infinity;

        mobileSentinelRefs.current.forEach((sent, idx) => {
          if (!sent) return;
          const cardH = cardRefs.current[idx]?.offsetHeight ?? 320;
          const slotCenterY = sent.getBoundingClientRect().top + cardH * 0.5;
          const dist = Math.abs(slotCenterY - targetCenterY);
          if (dist < bestCardDist) {
            bestCardDist = dist;
            nextMCard = idx;
          }
        });

        // If user has scrolled to the end of Selected Works, lock cleanly to final card 06 / 06
        const lastSent = mobileSentinelRefs.current[FEATURED_PROJECTS.length - 1];
        if (lastSent && lastSent.getBoundingClientRect().top <= targetCenterY) {
          nextMCard = FEATURED_PROJECTS.length - 1;
        }

        if (nextMCard !== activeReelIdxRef.current) {
          activeReelIdxRef.current = nextMCard;
          setActiveReelIdx(nextMCard);
        }

        if (archiveVisibleRef.current) {
          const midY = window.innerHeight * 0.5;
          let bestIdx = 0;
          let bestDist = Infinity;
          archiveRowRefs.current.forEach((row, idx) => {
            if (!row) return;
            const r = row.getBoundingClientRect();
            const d = Math.abs((r.top + r.bottom) * 0.5 - midY);
            if (d < bestDist) {
              bestDist = d;
              bestIdx = idx;
            }
          });
          if (bestIdx !== mobileArchiveIdxRef.current) {
            mobileArchiveIdxRef.current = bestIdx;
            setMobileArchiveIdx(bestIdx);
          }
        }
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

  // Viewport-Gated Velocity Bend + Razor-Snappy Works Inspect Cursor (0.12s quickTo)
  useEffect(() => {
    if (cursorBadgeRef.current) {
      gsap.set(cursorBadgeRef.current, { xPercent: -50, yPercent: -50 });
      cursorQuickRef.current.x = gsap.quickTo(cursorBadgeRef.current, 'x', {
        duration: 0.12,
        ease: 'power3.out',
      });
      cursorQuickRef.current.y = gsap.quickTo(cursorBadgeRef.current, 'y', {
        duration: 0.12,
        ease: 'power3.out',
      });
    }
    if (cursorInnerRef.current) {
      gsap.set(cursorInnerRef.current, { scale: 0, opacity: 0 });
    }

    let ioWorks: IntersectionObserver | null = null;
    if (pinSectionRef.current && 'IntersectionObserver' in window) {
      ioWorks = new IntersectionObserver(
        (entries) => {
          worksVisibleRef.current = entries[0]?.isIntersecting ?? false;
          if (!worksVisibleRef.current) closeInspectCursor();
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
    };

    rafId = requestAnimationFrame(tick);
    const hideOnBlur = () => closeInspectCursor();
    window.addEventListener('blur', hideOnBlur);

    return () => {
      ioWorks?.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('blur', hideOnBlur);
    };
  }, [velocityRef, closeInspectCursor]);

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
      {/* Portal-Mounted Razor-Snappy Fluid Cursor Inspect Badge */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="pointer-events-none fixed inset-0 z-[120] hidden lg:block">
            <div
              ref={cursorBadgeRef}
              aria-hidden="true"
              className="fixed top-0 left-0 will-change-transform"
            >
              <div
                id="work-inspect-cursor"
                ref={cursorInnerRef}
                className="inline-flex items-center gap-1.5 rounded-full backdrop-blur-md border px-3.5 py-1.5 text-xs font-medium shadow-xl will-change-transform"
                style={{
                  backgroundColor: `${activeTheme.accent}E6`,
                  borderColor: 'rgba(255,255,255,0.35)',
                  color: '#FFFFFF',
                  transform: cursorPressed ? 'scale(0.88)' : undefined,
                }}
              >
                <span>Inspect</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </div>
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
        className="relative lg:h-[100dvh] lg:flex lg:flex-col lg:justify-between overflow-x-clip lg:overflow-hidden pt-[72px] md:pt-20 pb-10 lg:pb-5"
        style={{ backgroundColor: FEATURED_PROJECTS[0]?.theme.bg ?? '#EFECE4', color: fgPrimary }}
      >
        {/* Dedicated Hardware-Accelerated Ambient Color Planes (Opacity Crossfade Only) */}
        {FEATURED_PROJECTS.map((proj, idx) => (
          <div
            key={proj.id}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-500 ease-out will-change-[opacity]"
            style={{
              backgroundColor: isDesktop
                ? proj.theme.bg
                : getMobileChromaticCard(proj.id, proj.theme).bg,
              opacity: idx === activeReelIdx ? 1 : 0,
            }}
          />
        ))}

        {/* Clean Razor-Sharp Sticky Header (Selected Works + Live 01 / 06 Counter) */}
        <div
          className="sticky top-[56px] lg:static z-30 lg:z-10 mx-auto w-full max-w-[1440px] px-6 md:px-14 lg:pr-24 shrink-0 py-3 lg:py-0 lg:pb-3 flex items-baseline justify-between gap-4 backdrop-blur-md lg:backdrop-blur-none transition-colors duration-500"
          style={
            !isDesktop
              ? {
                  backgroundColor: isLightStage
                    ? 'rgba(239, 236, 228, 0.88)'
                    : 'rgba(12, 12, 14, 0.86)',
                }
              : undefined
          }
        >
          <h2 className="font-serif text-3xl sm:text-4xl tracking-[-0.02em]" style={{ color: fgPrimary }}>
            Selected Works
          </h2>
          <span
            id="selected-works-live-counter"
            className="text-sm tabular-nums font-medium"
            style={{ color: fgSecondary }}
          >
            {(activeReelIdx + 1).toString().padStart(2, '0')} /{' '}
            {FEATURED_PROJECTS.length.toString().padStart(2, '0')}
          </span>
        </div>

        {/* Horizontal Gallery Track (Desktop) / Chromatic Stacking Showcase (Mobile) */}
        <div className="relative z-10 lg:flex-1 lg:min-h-0 lg:flex lg:items-center mt-4 lg:mt-0">
          <div
            ref={trackRef}
            onMouseDown={() => setCursorPressed(true)}
            onMouseUp={() => setCursorPressed(false)}
            className="flex flex-col lg:flex-row gap-8 lg:gap-16 px-4 sm:px-6 md:px-14 lg:pl-[max(3.5rem,7vw)] lg:pr-24 lg:h-full lg:max-h-[min(560px,calc(100dvh-215px))] lg:w-max items-stretch"
          >
            {FEATURED_PROJECTS.map((project, idx) => {
              const isXray = Boolean(xrayMap[project.id]);
              const isCentered = idx === activeReelIdx;
              const isHighlighted =
                highlightedLibrary && project.libraries.includes(highlightedLibrary);
              const slideTheme = project.theme;
              const mobPalette = getMobileChromaticCard(project.id, slideTheme);
              const slideLight = isDesktop ? slideTheme.polarity === 'light' : mobPalette.isLight;
              const slideInk = isDesktop
                ? slideLight
                  ? '#141312'
                  : '#F4EFE6'
                : mobPalette.ink;
              const slideMuted = isDesktop
                ? slideLight
                  ? '#5C5852'
                  : '#B5AFA4'
                : mobPalette.muted;
              const cardPrimary = isDesktop ? fgPrimary : mobPalette.ink;
              const cardSecondary = isDesktop ? fgSecondary : mobPalette.muted;
              const cardHairline = isDesktop ? hairline : mobPalette.hairline;
              const cardAccent = isDesktop ? slideTheme.accent : mobPalette.accent;

              return (
                <div key={project.id} className="contents">
                  {/* Non-sticky mobile scroll anchor for accurate 01 / 06 card tracking */}
                  <div
                    ref={(el) => {
                      mobileSentinelRefs.current[idx] = el;
                    }}
                    data-card-sentinel={idx}
                    aria-hidden="true"
                    className="lg:hidden h-px w-full -mb-8 pointer-events-none"
                  />

                  <article
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    onClick={() => {
                      onOpenProject(project);
                    }}
                    style={
                      isDesktop
                        ? { color: fgPrimary }
                        : {
                            backgroundColor: mobPalette.bg,
                            borderColor: mobPalette.hairline,
                            color: mobPalette.ink,
                            zIndex: 10 + idx,
                            isolation: 'isolate',
                            opacity: 1,
                          }
                    }
                    className={`featured-build-card group sticky top-[112px] lg:static w-full lg:w-[min(68vw,820px)] lg:h-full flex flex-col justify-between shrink-0 cursor-pointer lg:transition-opacity lg:duration-300 rounded-2xl border p-4 sm:p-5 shadow-[0_24px_56px_rgba(0,0,0,0.34)] lg:rounded-none lg:border-0 lg:p-0 lg:shadow-none ${
                      isCentered ? 'lg:opacity-100' : 'lg:opacity-55'
                    }`}
                  >
                  {/* Pure 60fps GPU-Composited 3D Tilt + Inner Depth Glide + Specular Glass Frame */}
                  <div
                    ref={(el) => {
                      mediaWrapRefs.current[idx] = el;
                    }}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== 'touch') {
                        snapOpenInspectCursor(e.clientX, e.clientY);
                      }
                    }}
                    onPointerLeave={() => {
                      closeInspectCursor();
                      const wrap = mediaWrapRefs.current[idx];
                      if (wrap) {
                        wrap.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
                      }
                      const sheen = mediaSheenRefs.current[idx];
                      if (sheen) {
                        sheen.style.opacity = '0';
                      }
                    }}
                    onPointerMove={(e) => {
                      if (e.pointerType !== 'touch') {
                        moveInspectCursor(e.clientX, e.clientY);
                      }
                      const r = e.currentTarget.getBoundingClientRect();
                      const nx = (e.clientX - r.left) / Math.max(1, r.width);
                      const ny = (e.clientY - r.top) / Math.max(1, r.height);

                      e.currentTarget.style.transform = `perspective(1100px) rotateY(${((nx - 0.5) * 7).toFixed(2)}deg) rotateX(${((ny - 0.5) * -7).toFixed(2)}deg)`;
                      const sheen = mediaSheenRefs.current[idx];
                      if (sheen && !isXray) {
                        sheen.style.opacity = '1';
                        sheen.style.background = `radial-gradient(420px circle at ${(nx * 100).toFixed(1)}% ${(ny * 100).toFixed(1)}%, rgba(255,255,255,0.16), transparent 62%)`;
                      }
                    }}
                    style={
                      project.id === 'the-mentalist'
                        ? {
                            background:
                              'radial-gradient(ellipse 85% 75% at 50% 45%, rgba(56,189,248,0.16), #0E151E 75%)',
                            boxShadow: '0 22px 60px rgba(56, 189, 248, 0.10)',
                          }
                        : !isDesktop
                          ? { backgroundColor: mobPalette.bg }
                          : undefined
                    }
                    className={`group/media relative flex-1 min-h-[160px] max-h-[48vh] mb-4 rounded-xl overflow-hidden bg-[#121215] lg:bg-black/20 transform-gpu transition-transform duration-200 ease-out will-change-transform ${
                      slideLight
                        ? ''
                        : project.id === 'the-mentalist'
                          ? 'ring-1 ring-[#38BDF8]/30'
                          : 'ring-1 ring-white/10'
                    } ${
                      isHighlighted ? 'ring-2 ring-[#C83E2B]' : ''
                    }`}
                  >
                    <div className="h-full w-full transform-gpu transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/media:scale-[1.035] will-change-transform">
                      <img
                        ref={(el) => {
                          mediaImgRefs.current[idx] = el;
                        }}
                        src={project.image}
                        alt={project.title}
                        loading="eager"
                        decoding="async"
                        className={`h-full w-full object-cover object-top transition-opacity duration-300 will-change-transform ${
                          project.id === 'the-mentalist' ? 'brightness-[1.22] contrast-[1.08]' : ''
                        } ${
                          isXray ? 'opacity-10 blur-sm' : 'opacity-100'
                        }`}
                      />
                    </div>

                    {/* Sleek Subtle Diagonal Specular Glass Sweep (100% GPU opacity) */}
                    <div
                      ref={(el) => {
                        mediaSheenRefs.current[idx] = el;
                      }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
                    />

                    {/* Animated 3-Layer SVG System Architecture Blueprint Peel */}
                    <div
                      className={`absolute inset-0 z-10 p-4 sm:p-7 flex flex-col justify-between overflow-y-auto transition-opacity duration-300 ${
                        isXray ? 'opacity-100' : 'opacity-0 pointer-events-none'
                      }`}
                      style={{
                        backgroundColor: isDesktop
                          ? slideLight
                            ? 'rgba(239, 236, 228, 0.95)'
                            : 'rgba(11, 11, 13, 0.94)'
                          : mobPalette.bg,
                        color: slideInk,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-serif italic text-lg sm:text-xl" style={{ color: cardAccent }}>
                          System Architecture
                        </p>
                        <span className="text-[11px] sm:text-xs" style={{ color: slideMuted }}>
                          {project.role}
                        </span>
                      </div>

                      <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6 my-auto py-2">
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
                            stroke={cardAccent}
                            strokeWidth="1.5"
                            strokeDasharray="6 6"
                          />
                        </svg>

                        <div className="border-l-2 pl-3" style={{ borderColor: cardAccent }}>
                          <p className="text-[11px] sm:text-xs mb-0.5" style={{ color: slideMuted }}>
                            Interface
                          </p>
                          <p className="text-xs sm:text-sm font-medium leading-snug sm:leading-relaxed">
                            {project.architecture.interface}
                          </p>
                        </div>

                        <div className="border-l-2 pl-3" style={{ borderColor: cardHairline }}>
                          <p className="text-[11px] sm:text-xs mb-0.5" style={{ color: slideMuted }}>
                            Logic &amp; Pipeline
                          </p>
                          <p className="text-xs sm:text-sm font-medium leading-snug sm:leading-relaxed">
                            {project.architecture.logic}
                          </p>
                        </div>

                        <div className="border-l-2 pl-3" style={{ borderColor: cardHairline }}>
                          <p className="text-[11px] sm:text-xs mb-0.5" style={{ color: slideMuted }}>
                            Infrastructure
                          </p>
                          <p className="text-xs sm:text-sm font-medium leading-snug sm:leading-relaxed">
                            {project.architecture.infrastructure}
                          </p>
                        </div>
                      </div>

                      <p className="text-[11px] sm:text-xs" style={{ color: slideMuted }}>
                        {project.libraries.join(' · ')}
                      </p>
                    </div>
                  </div>

                  {/* Clean Typographic Metadata Band Synced to Active Stage Polarity */}
                  <div className="shrink-0 space-y-2 lg:space-y-1.5">
                    <div className="flex flex-col lg:flex-row lg:items-baseline lg:justify-between gap-2 lg:gap-3">
                      <h3
                        className="font-serif text-2xl sm:text-3xl lg:text-4xl leading-tight lg:leading-none tracking-[-0.02em]"
                        style={{ color: cardPrimary }}
                      >
                        {project.title}
                      </h3>

                      <div className="flex items-center justify-between lg:justify-end gap-4 text-xs sm:text-sm font-medium shrink-0">
                        <button
                          type="button"
                          onClick={(e) => toggleXray(project.id, e)}
                          className="rounded-full border px-3 py-1 lg:py-0.5 text-xs transition-colors"
                          style={
                            isXray
                              ? {
                                  backgroundColor: isDesktop ? activeTheme.accent : cardAccent,
                                  borderColor: isDesktop ? activeTheme.accent : cardAccent,
                                  color: '#FFFFFF',
                                }
                              : {
                                  borderColor: cardHairline,
                                  color: cardSecondary,
                                }
                          }
                        >
                          {isXray ? 'Visual' : 'X-Ray'}
                        </button>

                        <span
                          className="editorial-link pb-0.5 whitespace-nowrap"
                          style={{
                            color: isDesktop
                              ? isCentered
                                ? slideTheme.accent
                                : activeTheme.accent
                              : cardAccent,
                          }}
                        >
                          <span>Read case study</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-baseline justify-between gap-2 lg:gap-3">
                      <p className="text-xs sm:text-sm line-clamp-2 lg:line-clamp-none lg:truncate max-w-xl" style={{ color: cardSecondary }}>
                        {project.tagline}
                      </p>
                      <span className="text-[11px] sm:text-xs" style={{ color: cardSecondary }}>
                        {project.libraries.slice(0, 4).join(' · ')}
                      </span>
                    </div>
                  </div>
                </article>
              </div>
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
              const isMobileActive = !isDesktop && mobileArchiveIdx === rowIdx;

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
                  data-mobile-active={isMobileActive ? 'true' : 'false'}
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
                  className="archive-row border-t border-black/12 py-7 md:py-10 cursor-pointer focus:outline-none"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 sm:gap-4">
                    {/* Left: Index Numeral + Spacious Display Sans Title */}
                    <div className="archive-row-left flex items-baseline gap-4 md:gap-6 min-w-0">
                      <span
                        className={`text-xs font-medium tabular-nums shrink-0 transition-colors duration-300 ${
                          isMobileActive ? 'text-[#C83E2B] font-semibold' : 'text-[#78736C]'
                        }`}
                      >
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

                    {/* Right: Discipline & Stack Summary + Mobile Scroll-Center Thumbnail Pill + Year */}
                    <div className="archive-row-right flex items-center justify-between sm:justify-end gap-4 sm:gap-5 text-sm text-[#5C5852] sm:text-right shrink-0 sm:whitespace-nowrap">
                      <span className="truncate">
                        {project.role} · {project.libraries.slice(0, 3).join(' · ')}
                      </span>
                      <div className="flex items-center gap-3 shrink-0">
                        <div
                          aria-hidden="true"
                          className={`lg:hidden h-10 rounded overflow-hidden border border-black/12 bg-black/5 shadow-sm transition-[width,opacity,transform] duration-300 ease-out will-change-transform ${
                            isMobileActive ? 'w-14 opacity-100 scale-100' : 'w-0 opacity-0 scale-90 border-0'
                          }`}
                        >
                          <img
                            src={project.image}
                            alt=""
                            decoding="async"
                            className="h-full w-full object-cover object-top"
                          />
                        </div>
                        <span
                          className={`tabular-nums text-xs shrink-0 transition-colors duration-300 ${
                            isMobileActive ? 'text-[#C83E2B] font-medium' : 'text-[#78736C]'
                          }`}
                        >
                          {project.year}
                        </span>
                      </div>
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
