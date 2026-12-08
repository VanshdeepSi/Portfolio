import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Matter from 'matter-js';
import { ArrowUpRight } from 'lucide-react';
import {
  PORTFOLIO_DATA,
  PortfolioProject,
  SkillCategory,
  SkillLibraryItem,
} from '../data/portfolio';
import { TechIcon } from './TechIcon';

gsap.registerPlugin(ScrollTrigger);

const MATRIX_FILTER_TABS: Array<{ id: 'ALL' | SkillCategory; label: string }> = [
  { id: 'Frontend & Motion', label: 'Frontend' },
  { id: 'Languages & Core', label: 'Languages' },
  { id: 'Applied AI', label: 'Applied AI' },
  { id: 'Infrastructure', label: 'Infra' },
  { id: 'ALL', label: 'All' },
];

function getTokenStyle(category: SkillCategory, idx: number, isSelected: boolean): string {
  const shape =
    idx % 3 === 0 ? 'rounded-full' : idx % 3 === 1 ? 'rounded-2xl' : 'rounded-xl';

  if (isSelected) {
    return `${shape} bg-[#C83E2B] text-[#FAF6F0] ring-2 ring-[#F4F0E8] border border-white/40 font-semibold`;
  }

  switch (category) {
    case 'Frontend & Motion':
      return `${shape} bg-[#F5F2EB] text-[#141312] border border-white/60 hover:ring-2 hover:ring-[#C83E2B]`;
    case 'Languages & Core':
      return `${shape} bg-[#1D1D22] text-[#F4F0E8] border border-white/25 hover:border-[#F4F0E8]`;
    case 'Applied AI':
      return `${shape} bg-[#113830] text-[#E6F2EE] border border-[#2C6B5D] hover:border-[#6EE7B7]`;
    case 'Infrastructure':
      return `${shape} bg-[#C83E2B] text-[#FAF6F0] border border-[#E26D5C] hover:border-white`;
  }
}

interface Props {
  onSelectLibrary: (libName: string | null) => void;
  onOpenProject: (project: PortfolioProject) => void;
  onLayoutChange?: () => void;
}

const BANDS: SkillCategory[] = [
  'Frontend & Motion',
  'Languages & Core',
  'Applied AI',
  'Infrastructure',
];

export function GravityStackLab({ onSelectLibrary, onOpenProject, onLayoutChange }: Props) {
  const chamberRef = useRef<HTMLDivElement>(null);
  const capsuleRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const engineRef = useRef<Matter.Engine | null>(null);
  const bodiesMapRef = useRef<Map<string, { body: Matter.Body; w: number; h: number }>>(new Map());
  const hasDroppedRef = useRef(false);
  const pointerChamberRef = useRef({ x: 0, y: 0, vx: 0, vy: 0, inside: false });
  const pointerDownPosRef = useRef({ x: 0, y: 0 });

  const [viewMode, setViewMode] = useState<'physics' | 'matrix'>('physics');
  const [mobileMatrixBand, setMobileMatrixBand] = useState<'ALL' | SkillCategory>('Frontend & Motion');
  const [zeroG, setZeroG] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState<SkillLibraryItem | null>(null);
  const [dropSeed, setDropSeed] = useState(0);

  useEffect(() => {
    onSelectLibrary(selectedSkill?.name ?? null);
  }, [selectedSkill, onSelectLibrary]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh();
      onLayoutChange?.();
    }, 60);
    return () => window.clearTimeout(id);
  }, [viewMode, mobileMatrixBand, selectedSkill?.id, onLayoutChange]);

  // Full-Bleed Architectural Obsidian 2D Matter.js Physics Chamber
  useEffect(() => {
    if (viewMode !== 'physics') return;
    const chamber = chamberRef.current;
    if (!chamber) return;

    const width = Math.max(320, chamber.clientWidth);
    const height = Math.max(400, chamber.clientHeight);
    const isNarrow = width < 640;

    const engine = Matter.Engine.create({
      enableSleeping: true,
      gravity: { x: 0, y: zeroG ? 0 : 1.0, scale: 0.001 },
    });
    engineRef.current = engine;

    const wallThick = 80;
    const walls = [
      Matter.Bodies.rectangle(width / 2, height + wallThick / 2, width + 160, wallThick, {
        isStatic: true,
        restitution: 0.65,
        friction: 0.22,
      }),
      Matter.Bodies.rectangle(width / 2, -wallThick / 2 - 10, width + 160, wallThick, {
        isStatic: true,
        restitution: 0.72,
      }),
      Matter.Bodies.rectangle(-wallThick / 2, height / 2, wallThick, height * 2, {
        isStatic: true,
        restitution: 0.65,
      }),
      Matter.Bodies.rectangle(width + wallThick / 2, height / 2, wallThick, height * 2, {
        isStatic: true,
        restitution: 0.65,
      }),
    ];
    Matter.Composite.add(engine.world, walls);

    const bodyMap = new Map<string, { body: Matter.Body; w: number; h: number }>();
    bodiesMapRef.current = bodyMap;

    const isCoarseMobile =
      window.matchMedia('(pointer: coarse)').matches ||
      ('ontouchstart' in window && width < 768);

    const skills = PORTFOLIO_DATA.skillsAndLibraries;
    const cols = isNarrow ? 3 : Math.max(2, Math.floor(width / 205));

    skills.forEach((skill, idx) => {
      const el = capsuleRefs.current[skill.id];
      const w = Math.max(isNarrow ? 94 : 145, el ? el.offsetWidth : skill.name.length * 8.5 + 54);
      const h = Math.max(isNarrow ? 36 : 52, el ? el.offsetHeight : 52);

      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = Math.min(
        width - w / 2 - 12,
        Math.max(w / 2 + 12, (width / (cols + 1)) * (col + 1) + (Math.random() - 0.5) * (isNarrow ? 16 : 26))
      );
      const y = (isNarrow ? 26 : 38) + row * (isNarrow ? 40 : 60);

      const body = Matter.Bodies.rectangle(x, y, w, h, {
        chamfer: { radius: idx % 3 === 0 ? 22 : 12 },
        restitution: 0.58,
        friction: 0.14,
        frictionAir: zeroG ? 0.004 : 0.012,
        density: 0.0022,
        angle: (Math.random() - 0.5) * 0.2,
      });

      if (zeroG) {
        Matter.Body.setVelocity(body, {
          x: (Math.random() - 0.5) * 3.8,
          y: (Math.random() - 0.5) * 3.8,
        });
      }

      bodyMap.set(skill.id, { body, w, h });
      Matter.Composite.add(engine.world, body);
    });

    let mouseConstraint: Matter.MouseConstraint | null = null;
    if (!isCoarseMobile) {
      const mouse = Matter.Mouse.create(chamber);
      const mouseAny = mouse as unknown as {
        mousewheel?: EventListener;
        element?: HTMLElement;
      };
      if (mouseAny.element && mouseAny.mousewheel) {
        mouseAny.element.removeEventListener('wheel', mouseAny.mousewheel);
        mouseAny.element.removeEventListener('DOMMouseScroll', mouseAny.mousewheel);
      }

      mouseConstraint = Matter.MouseConstraint.create(engine, {
        mouse,
        constraint: {
          stiffness: 0.24,
          render: { visible: false },
        },
      });
      Matter.Composite.add(engine.world, mouseConstraint);
    }

    let chamberVisible = false;
    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          chamberVisible = entries[0]?.isIntersecting ?? false;
        },
        { rootMargin: '200px 0px', threshold: 0.01 }
      );
      io.observe(chamber);
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!chamberVisible) {
        lastTime = now;
        return;
      }

      const wPerf = window as unknown as { __perfTicks?: { heroGl: number; matter: number } };
      if (!wPerf.__perfTicks) wPerf.__perfTicks = { heroGl: 0, matter: 0 };
      wPerf.__perfTicks.matter += 1;

      const dt = Math.min(32, now - lastTime);
      lastTime = now;

      // Cursor Wind Ripple Impulse (Wakes Sleeping Bodies Nearby)
      const cp = pointerChamberRef.current;
      if (cp.inside && (!mouseConstraint || !mouseConstraint.body)) {
        const speed = Math.hypot(cp.vx, cp.vy);
        if (speed > 3.5) {
          bodyMap.forEach(({ body }) => {
            const dx = body.position.x - cp.x;
            const dy = body.position.y - cp.y;
            const d = Math.hypot(dx, dy);
            if (d > 6 && d < 140) {
              Matter.Sleeping.set(body, false);
              const force = ((140 - d) / 140) * Math.min(0.0022, speed * 0.0001);
              Matter.Body.applyForce(body, body.position, {
                x: (dx / d) * force,
                y: (dy / d) * force - 0.0003,
              });
            }
          });
        }
        cp.vx *= 0.82;
        cp.vy *= 0.82;
      }

      Matter.Engine.update(engine, dt || 16.67);

      bodyMap.forEach(({ body, w, h }, id) => {
        if (body.isSleeping) return;
        const el = capsuleRefs.current[id];
        if (!el) return;
        const x = body.position.x - w / 2;
        const y = body.position.y - h / 2;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${body.angle.toFixed(4)}rad)`;
      });
    };
    rafId = requestAnimationFrame(tick);

    const st = ScrollTrigger.create({
      trigger: chamber,
      start: 'top 78%',
      once: true,
      onEnter: () => {
        if (!hasDroppedRef.current) {
          hasDroppedRef.current = true;
          let i = 0;
          bodyMap.forEach(({ body }) => {
            Matter.Sleeping.set(body, false);
            Matter.Body.setPosition(body, {
              x: body.position.x,
              y: 30 + (i % 4) * 34,
            });
            Matter.Body.setVelocity(body, { x: (Math.random() - 0.5) * 2.5, y: 1.8 });
            i++;
          });
        }
      },
    });

    return () => {
      st.kill();
      io?.disconnect();
      cancelAnimationFrame(rafId);
      Matter.Composite.clear(engine.world, false);
      Matter.Engine.clear(engine);
      engineRef.current = null;
    };
  }, [viewMode, dropSeed]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.gravity.y = zeroG ? 0 : 1.0;
    if (zeroG) {
      bodiesMapRef.current.forEach(({ body }) => {
        Matter.Sleeping.set(body, false);
        body.frictionAir = 0.004;
        Matter.Body.setVelocity(body, {
          x: (Math.random() - 0.5) * 4.5,
          y: (Math.random() - 0.5) * 4.5,
        });
        Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.04);
      });
    } else {
      bodiesMapRef.current.forEach(({ body }) => {
        Matter.Sleeping.set(body, false);
        body.frictionAir = 0.012;
      });
    }
  }, [zeroG]);

  const fireBurst = () => {
    const chamber = chamberRef.current;
    if (!chamber) return;
    const cx = chamber.clientWidth / 2;
    const cy = chamber.clientHeight * 0.65;
    bodiesMapRef.current.forEach(({ body }) => {
      Matter.Sleeping.set(body, false);
      const dx = body.position.x - cx;
      const dy = body.position.y - cy - 40;
      const dist = Math.max(40, Math.hypot(dx, dy));
      const power = 14 / Math.sqrt(dist * 0.08);
      Matter.Body.setVelocity(body, {
        x: (dx / dist) * power * 1.4,
        y: (dy / dist) * power - 7,
      });
      Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.14);
    });
  };

  const linkedProjects = useMemo(() => {
    if (!selectedSkill) return [];
    return PORTFOLIO_DATA.projects.filter((p) =>
      selectedSkill.usedInProjectIds.includes(p.id)
    );
  }, [selectedSkill]);

  return (
    <section
      id="stack"
      className="section-contain relative bg-[#ECE7DE] text-[#141312] pt-24 md:pt-28 pb-24 sm:pb-28 scroll-mt-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-14 lg:pr-24 space-y-8">
        {/* Clean Editorial Header + Sleek Minimal Glass Controls */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="font-serif text-4xl sm:text-5xl tracking-[-0.02em] text-[#141312]">
              The Gravity Lab
            </h2>
            <p className="text-sm text-[#5C5852]">
              Grab, fling, burst, or click any token to trace shipped projects.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 text-xs font-medium w-full sm:w-auto">
            <div className="inline-flex w-full sm:w-auto rounded-full bg-[#DED8CC] p-1">
              <button
                type="button"
                onClick={() => {
                  setViewMode('physics');
                }}
                className={`flex-1 sm:flex-initial rounded-full px-4 py-1.5 transition-colors ${
                  viewMode === 'physics'
                    ? 'bg-[#141312] text-[#F5F2EB]'
                    : 'text-[#5C5852] hover:text-[#141312]'
                }`}
              >
                Physics
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode('matrix');
                }}
                className={`flex-1 sm:flex-initial rounded-full px-4 py-1.5 transition-colors ${
                  viewMode === 'matrix'
                    ? 'bg-[#141312] text-[#F5F2EB]'
                    : 'text-[#5C5852] hover:text-[#141312]'
                }`}
              >
                Matrix
              </button>
            </div>

            {viewMode === 'physics' && (
              <div className="grid grid-cols-3 sm:flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    setZeroG((z) => !z);
                  }}
                  className={`rounded-full px-3 sm:px-4 py-1.5 text-center whitespace-nowrap transition-colors ${
                    zeroG
                      ? 'bg-[#C83E2B] text-[#FAF6F0]'
                      : 'bg-[#F5F2EB] text-[#141312] hover:bg-[#141312] hover:text-[#F5F2EB]'
                  }`}
                >
                  Zero-G {zeroG ? 'on' : 'off'}
                </button>
                <button
                  type="button"
                  onClick={fireBurst}
                  className="rounded-full bg-[#F5F2EB] text-[#141312] px-3 sm:px-4 py-1.5 text-center whitespace-nowrap hover:bg-[#C83E2B] hover:text-[#FAF6F0] transition-colors"
                >
                  Burst
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDropSeed((s) => s + 1);
                  }}
                  className="rounded-full bg-[#F5F2EB] text-[#141312] px-3 sm:px-4 py-1.5 text-center whitespace-nowrap hover:bg-[#141312] hover:text-[#F5F2EB] transition-colors"
                >
                  Re-Drop
                </button>
              </div>
            )}
          </div>
        </div>

        {/* FULL-BLEED ARCHITECTURAL OBSIDIAN PHYSICS THEATER (pan-y scroll safe on mobile) */}
        {viewMode === 'physics' ? (
          <div
            id="gravity-physics-stage"
            ref={chamberRef}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - r.left;
              const y = e.clientY - r.top;
              pointerChamberRef.current.vx = x - pointerChamberRef.current.x;
              pointerChamberRef.current.vy = y - pointerChamberRef.current.y;
              pointerChamberRef.current.x = x;
              pointerChamberRef.current.y = y;
              pointerChamberRef.current.inside = true;
            }}
            onPointerLeave={() => {
              pointerChamberRef.current.inside = false;
            }}
            className="relative h-[430px] sm:h-[440px] w-full rounded-2xl overflow-hidden bg-[#101012] select-none shadow-[0_24px_60px_rgba(20,19,18,0.18)]"
            style={{
              touchAction: 'pan-y',
              backgroundImage:
                'radial-gradient(ellipse 65% 60% at 50% 40%, rgba(244,240,232,0.06), transparent 72%)',
            }}
          >
            {/* Subtle Architectural Corner Crosshairs */}
            <span aria-hidden="true" className="pointer-events-none absolute top-4 left-4 h-3.5 w-3.5 border-l border-t border-white/20" />
            <span aria-hidden="true" className="pointer-events-none absolute top-4 right-4 h-3.5 w-3.5 border-r border-t border-white/20" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 h-3.5 w-3.5 border-l border-b border-white/20" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 h-3.5 w-3.5 border-r border-b border-white/20" />

            {/* Quiet Monumental Upper Chamber Watermark */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-10 sm:top-12 flex justify-center select-none"
            >
              <span className="font-serif italic text-[clamp(2.8rem,7vw,6.2rem)] leading-none tracking-[-0.02em] text-[#F4F0E8]/[0.04] whitespace-nowrap">
                STACK &amp; SYSTEMS
              </span>
            </div>

            {PORTFOLIO_DATA.skillsAndLibraries.map((skill, idx) => {
              const isSelected = selectedSkill?.id === skill.id;
              return (
                <button
                  key={skill.id}
                  ref={(el) => {
                    capsuleRefs.current[skill.id] = el;
                  }}
                  type="button"
                  onPointerDown={(e) => {
                    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
                    const entry = bodiesMapRef.current.get(skill.id);
                    if (entry) Matter.Sleeping.set(entry.body, false);
                  }}
                  onClick={(e) => {
                    const dist = Math.hypot(
                      e.clientX - pointerDownPosRef.current.x,
                      e.clientY - pointerDownPosRef.current.y
                    );
                    if (dist < 10) {
                      const entry = bodiesMapRef.current.get(skill.id);
                      if (entry) {
                        Matter.Sleeping.set(entry.body, false);
                        Matter.Body.setVelocity(entry.body, {
                          x: (Math.random() - 0.5) * 4.5,
                          y: -5.5,
                        });
                        Matter.Body.setAngularVelocity(entry.body, (Math.random() - 0.5) * 0.12);
                      }
                      setSelectedSkill((prev) => (prev?.id === skill.id ? null : skill));
                    }
                  }}
                  className={`gravity-token absolute top-0 left-0 inline-flex items-center gap-2 sm:gap-2.5 px-3.5 py-2 sm:px-6 sm:py-3.5 text-xs sm:text-[15px] font-medium cursor-grab active:cursor-grabbing will-change-transform transition-shadow shadow-[0_8px_22px_rgba(0,0,0,0.45)] ${getTokenStyle(
                    skill.category,
                    idx,
                    isSelected
                  )}`}
                >
                  <TechIcon iconKey={skill.iconKey} className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0" />
                  <span className="whitespace-nowrap">{skill.name}</span>
                </button>
              );
            })}
          </div>
        ) : (
          /* Recruiter Spec Matrix: Compact Filter + Inline Accordion on Mobile / 4-Column Grid on Desktop */
          <div id="gravity-matrix-stage" className="space-y-4">
            {/* Mobile Compact Single-Line Category Filter Tabs */}
            <div className="flex md:hidden flex-nowrap items-center gap-1.5 overflow-x-auto pb-1">
              {MATRIX_FILTER_TABS.map((tab) => {
                const activeTab = mobileMatrixBand === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setMobileMatrixBand(tab.id);
                      setSelectedSkill(null);
                    }}
                    className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                      activeTab
                        ? 'bg-[#141312] text-[#F5F2EB]'
                        : 'bg-[#F5F2EB] text-[#5C5852] hover:text-[#141312]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {BANDS.map((band) => {
                const items = PORTFOLIO_DATA.skillsAndLibraries.filter((s) => s.category === band);
                const visibleOnMobile =
                  mobileMatrixBand === 'ALL' || mobileMatrixBand === band;
                return (
                  <div
                    key={band}
                    className={`${
                      visibleOnMobile ? 'block' : 'hidden md:block'
                    } rounded-xl bg-[#F5F2EB] p-5 sm:p-6 space-y-3.5`}
                  >
                    <p className="font-serif italic text-2xl text-[#C83E2B]">{band}</p>
                    <div className="space-y-2">
                      {items.map((skill) => {
                        const active = selectedSkill?.id === skill.id;
                        const rowProjects = PORTFOLIO_DATA.projects.filter((p) =>
                          skill.usedInProjectIds.includes(p.id)
                        );
                        return (
                          <div key={skill.id} className="space-y-1">
                            <button
                              type="button"
                              aria-expanded={active}
                              onClick={() => {
                                setSelectedSkill((prev) =>
                                  prev?.id === skill.id ? null : skill
                                );
                              }}
                              className={`matrix-skill-row w-full flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                                active
                                  ? 'bg-[#C83E2B] text-[#FAF6F0]'
                                  : 'bg-white/75 text-[#141312] hover:bg-[#141312] hover:text-[#F5F2EB]'
                              }`}
                            >
                              <span className="flex items-center gap-2.5">
                                <TechIcon iconKey={skill.iconKey} className="w-4 h-4 shrink-0" />
                                <span>{skill.name}</span>
                              </span>
                              <span className="text-xs opacity-70 tabular-nums">
                                {skill.usedInProjectIds.length}
                              </span>
                            </button>

                            {/* Inline Accordion Drawer Beneath Tapped Row */}
                            <div
                              data-matrix-drawer={skill.id}
                              className="grid transition-[grid-template-rows] duration-[280ms] ease-out"
                              style={{
                                gridTemplateRows: active ? '1fr' : '0fr',
                              }}
                            >
                              <div className="overflow-hidden">
                                <div className="pt-1.5 pb-1 px-1 flex flex-wrap gap-1.5">
                                  {rowProjects.map((proj) => (
                                    <button
                                      key={proj.id}
                                      type="button"
                                      onClick={() => onOpenProject(proj)}
                                      className="inline-flex items-center gap-1 rounded-full bg-[#141312] text-[#F5F2EB] px-3 py-1 text-xs font-medium hover:bg-[#C83E2B] transition-colors"
                                    >
                                      <span>{proj.shortTitle ?? proj.title}</span>
                                      <ArrowUpRight className="w-3 h-3" />
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Docked Live Shipped-Project Tray Beneath Stage (Hidden color-dot legend when Matrix mode is active) */}
        {(viewMode === 'physics' || selectedSkill) && (
          <div
            id="gravity-trace-tray"
            className="border-t border-black/15 pt-5 flex flex-wrap items-center justify-between gap-4"
          >
            {selectedSkill ? (
              <>
                <div className="flex items-baseline gap-3">
                  <span className="font-serif italic text-2xl text-[#C83E2B]">
                    {selectedSkill.name}
                  </span>
                  <span className="text-sm text-[#5C5852]">shipped in</span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {linkedProjects.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => {
                        onOpenProject(proj);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#141312] text-[#F5F2EB] px-4 py-1.5 text-xs font-medium hover:bg-[#C83E2B] transition-colors"
                    >
                      <span>{proj.title}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSkill(null);
                    }}
                    className="text-xs text-[#5C5852] hover:text-[#C83E2B] ml-2"
                  >
                    Clear
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#4D4A45]">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#F5F2EB] ring-1 ring-black/25" />
                  <span>Frontend</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#1D1D22]" />
                  <span>Languages</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#113830]" />
                  <span>Applied AI</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#C83E2B]" />
                  <span>Cloud &amp; Infra</span>
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
