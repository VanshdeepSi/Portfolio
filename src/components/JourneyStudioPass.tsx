import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { SlotRollText } from './SlotRollText';

gsap.registerPlugin(ScrollTrigger);

export function JourneyStudioPass() {
  const sectionRef = useRef<HTMLElement>(null);
  const spineTrackRef = useRef<HTMLDivElement>(null);
  const spineFillRef = useRef<HTMLDivElement>(null);
  const spineTipRef = useRef<HTMLDivElement>(null);
  const passBoundsRef = useRef<HTMLDivElement>(null);
  const passCardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const holoStripRef = useRef<HTMLDivElement>(null);

  const activeNodeRef = useRef(0);
  const [istClock, setIstClock] = useState('');
  const [activeNodeIdx, setActiveNodeIdx] = useState(0);

  useEffect(() => {
    const update = () => {
      try {
        const fmt = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date());
        setIstClock(`${fmt} IST`);
      } catch {
        setIstClock('IST');
      }
    };
    update();
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (spineTrackRef.current && spineFillRef.current && spineTipRef.current) {
        ScrollTrigger.create({
          trigger: spineTrackRef.current,
          start: 'top 65%',
          end: 'bottom 55%',
          scrub: 0.4,
          onUpdate: (self) => {
            const p = self.progress;
            spineFillRef.current!.style.transform = `scaleY(${p.toFixed(4)})`;
            spineTipRef.current!.style.top = `${(p * 100).toFixed(2)}%`;
            const idx = Math.min(
              PORTFOLIO_DATA.journey.length - 1,
              Math.floor(p * PORTFOLIO_DATA.journey.length)
            );
            if (idx !== activeNodeRef.current) {
              activeNodeRef.current = idx;
              setActiveNodeIdx(idx);
            }
          },
        });
      }

      // Masked vertical rise + subtle leftward slide on architectural milestone ledger rows
      const items = section.querySelectorAll<HTMLElement>('[data-journey-item]');
      items.forEach((el) => {
        gsap.fromTo(
          el,
          { x: -24, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // Touch / Mobile Scroll-Scrubbed 3D Studio Pass Tilt + Diagonal Specular Foil Sweep
      const isCoarseMobile =
        window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 1024;
      if (isCoarseMobile && passBoundsRef.current && passCardRef.current) {
        ScrollTrigger.create({
          trigger: passBoundsRef.current,
          start: 'top 90%',
          end: 'bottom 15%',
          scrub: true,
          onUpdate: (self) => {
            const p = self.progress;
            const rotX = (6 - p * 10).toFixed(2);
            const rotY = (Math.sin(p * Math.PI) * 3.5 - 1.5).toFixed(2);
            if (passCardRef.current) {
              passCardRef.current.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
            }
            if (sheenRef.current) {
              const px = (20 + p * 60).toFixed(1);
              const py = (20 + p * 55).toFixed(1);
              sheenRef.current.style.background = `radial-gradient(circle at ${px}% ${py}%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.08) 40%, transparent 72%)`;
            }
            if (holoStripRef.current) {
              holoStripRef.current.style.backgroundPosition = `0% ${Math.round(10 + p * 170)}%`;
            }
          },
        });
      }
    }, section);

    return () => ctx.revert();
  }, []);

  const handlePassMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const bounds = passBoundsRef.current;
    const card = passCardRef.current;
    if (!bounds || !card) return;
    const rect = bounds.getBoundingClientRect();
    const nx = Math.min(0.5, Math.max(-0.5, (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5));
    const ny = Math.min(0.5, Math.max(-0.5, (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5));

    const rx = (ny * -16).toFixed(2);
    const ry = (nx * 16).toFixed(2);
    card.style.transform = `perspective(1000px) rotateY(${ry}deg) rotateX(${rx}deg) scale3d(1.015, 1.015, 1.015)`;

    if (sheenRef.current) {
      const px = ((nx + 0.5) * 100).toFixed(1);
      const py = ((ny + 0.5) * 100).toFixed(1);
      sheenRef.current.style.background = `radial-gradient(circle at ${px}% ${py}%, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0.08) 38%, transparent 72%)`;
    }
    if (holoStripRef.current) {
      const shift = Math.round((nx + ny + 1) * 95);
      holoStripRef.current.style.backgroundPosition = `0% ${shift}%`;
    }
  };

  const handlePassLeave = () => {
    if (passCardRef.current) {
      passCardRef.current.style.transform =
        'perspective(1000px) rotateY(0deg) rotateX(0deg) scale3d(1, 1, 1)';
    }
    if (sheenRef.current) {
      sheenRef.current.style.background =
        'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.14) 0%, transparent 60%)';
    }
    if (holoStripRef.current) {
      holoStripRef.current.style.backgroundPosition = '0% 25%';
    }
  };

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="section-contain relative z-10 bg-[#F5F2EB] text-[#141312] border-t border-black/10 pt-28 md:pt-36 pb-20 sm:pb-24 scroll-mt-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-14 lg:pr-24">
        <div className="mb-14 flex flex-wrap items-baseline justify-between gap-4 border-b border-black/15 pb-6">
          <h2 className="font-serif text-4xl sm:text-5xl tracking-[-0.02em] text-[#141312]">
            Journey &amp; Education
          </h2>
          <span className="text-sm text-[#5C5852]">Patiala &amp; New Delhi</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Column (7 Cols): Frameless Architectural Hairline Ledger + Shared 24px Spine */}
          <div ref={spineTrackRef} className="lg:col-span-7 relative">
            {/* Shared 24px Spine Gutter (exact x=12px center on mobile & desktop) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-8 bottom-8 w-6 z-0"
            >
              <div
                id="journey-spine-rail"
                className="absolute left-1/2 -translate-x-1/2 inset-y-0 w-[2px] bg-black/[0.12] overflow-hidden"
              >
                <div
                  id="journey-spine-fill"
                  ref={spineFillRef}
                  className="w-full h-full bg-[#C83E2B] origin-top"
                  style={{ transform: 'scaleY(0)' }}
                />
              </div>
            </div>

            {/* Live Scroll Orb Layer (z-20, concentric with milestone rings) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-8 bottom-8 w-6 z-20"
            >
              <div
                id="journey-spine-tip"
                ref={spineTipRef}
                className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-[#C83E2B] shadow-[0_0_12px_rgba(200,62,43,0.8)]"
                style={{ top: '0%' }}
              />
            </div>

            <div>
              {PORTFOLIO_DATA.journey.map((item, idx) => {
                const isLit = idx <= activeNodeIdx;
                return (
                  <div
                    key={item.id}
                    className="group relative pl-9 sm:pl-12"
                  >
                    {/* Milestone Ring anchored to static row wrapper (exact x=12px center) */}
                    <span
                      aria-hidden="true"
                      data-journey-node=""
                      className={`pointer-events-none absolute left-3 -translate-x-1/2 top-8 -translate-y-1/2 z-10 h-3 w-3 rounded-full border-[1.5px] ring-[3px] ring-[#F5F2EB] transition-[background-color,border-color,transform] duration-300 ${
                        isLit
                          ? 'bg-[#F5F2EB] border-[#C83E2B] scale-110'
                          : 'bg-[#F5F2EB] border-black/30'
                      }`}
                    />

                    {/* Zero-Box Architectural Ledger Entry separated solely by whisper-thin hairlines */}
                    <article
                      data-journey-item=""
                      className={`journey-card py-6 sm:py-7 border-b border-black/[0.10] ${
                        idx === 0 ? 'border-t border-black/[0.10]' : ''
                      } group-hover:border-black/25 transition-[padding,border-color] duration-300 group-hover:pl-2 will-change-transform`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                        <span
                          className={`transition-colors duration-300 ${
                            isLit
                              ? 'text-[#C83E2B] font-medium'
                              : 'text-[#5C5852] group-hover:text-[#C83E2B]'
                          }`}
                        >
                          {item.organization}
                        </span>
                        <span className="text-[#6E6A63] tabular-nums">
                          {item.period} · {item.location}
                        </span>
                      </div>

                      <h3 className="font-serif text-2xl sm:text-3xl leading-tight text-[#141312] group-hover:text-[#08080A] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#4A4742] mt-2.5 max-w-2xl">
                        {item.detail}
                      </p>
                    </article>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column (5 Cols): Sticky 3D Holographic Brushed-Titanium Studio Pass */}
          <div id="studio-pass-sticky" ref={passBoundsRef} className="lg:col-span-5 lg:sticky lg:top-28">
            <div
              id="studio-pass-card"
              ref={passCardRef}
              onPointerMove={handlePassMove}
              onPointerLeave={handlePassLeave}
              className="relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#1C1D22] via-[#111215] to-[#090A0C] text-[#F4F0E8] p-6 sm:p-8 shadow-[0_36px_80px_-18px_rgba(20,19,18,0.5),inset_0_1px_0_rgba(255,255,255,0.1)] transition-transform duration-150 ease-out will-change-transform"
            >
              {/* Prismatic Holographic Foil Security Edge */}
              <div
                ref={holoStripRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 left-0 w-[6px] opacity-90"
                style={{
                  backgroundImage:
                    'linear-gradient(180deg, #C81D25, #D4A359, #10B981, #38BDF8, #A855F7, #C81D25)',
                  backgroundSize: '100% 300%',
                  backgroundPosition: '0% 25%',
                }}
              />

              {/* Brushed-Metal Specular Reflection Layer */}
              <div
                ref={sheenRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.14) 0%, transparent 60%)',
                }}
              />

              {/* Machined Lanyard Slot */}
              <div className="relative z-10 mx-auto mb-6 h-2.5 w-16 rounded-full bg-[#070708] border border-white/15" />

              <div className="relative z-10 flex items-center justify-between text-xs text-[#A6A198] border-b border-white/15 pb-3.5 mb-6">
                <span className="font-medium text-[#F4F0E8]/90">Studio Pass</span>
                <span className="inline-flex items-center gap-2 tabular-nums">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] animate-pulse" />
                  <span>{istClock || 'IST'}</span>
                </span>
              </div>

              {/* Seamless Transparent Portrait Directly Printed on Brushed-Titanium Pass (Zero Grey Box) */}
              <div className="relative z-10 flex items-center gap-5">
                <div className="relative h-28 w-24 shrink-0 overflow-hidden bg-transparent">
                  <img
                    src={PORTFOLIO_DATA.profile.portrait}
                    alt={PORTFOLIO_DATA.profile.name}
                    className="h-full w-full object-cover object-top"
                    style={{
                      filter: 'contrast(1.04) saturate(0.96)',
                      maskImage:
                        'radial-gradient(ellipse 72% 84% at 50% 42%, black 55%, transparent 98%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 72% 84% at 50% 42%, black 55%, transparent 98%)',
                    }}
                  />
                </div>
                <div>
                  <h3 className="font-serif text-lg leading-snug sm:text-2xl md:text-3xl sm:leading-none text-[#F4F0E8]">
                    {PORTFOLIO_DATA.profile.name}
                  </h3>
                  <p className="text-xs text-[#A6A198] mt-2">
                    B.E. Electronics &amp; Computer · TIET ’29
                  </p>
                  <p className="text-xs text-[#78736C] mt-0.5">
                    {PORTFOLIO_DATA.profile.location}
                  </p>
                </div>
              </div>

              <p className="relative z-10 mt-6 text-sm leading-relaxed text-[#A6A198] border-t border-white/15 pt-5">
                {PORTFOLIO_DATA.profile.studioPassBio}
              </p>

              {/* Clean Minimal 3-Row Specification Ledger */}
              <dl className="relative z-10 mt-5 border-t border-white/10 pt-4 space-y-2.5 text-xs">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[#78736C] shrink-0">Focus</dt>
                  <dd className="text-right text-[#F4F0E8]/90">Full-Stack, Motion &amp; Applied AI</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[#78736C] shrink-0">Location</dt>
                  <dd className="text-right text-[#F4F0E8]/90">Patiala &amp; New Delhi, IN</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[#78736C] shrink-0">Availability</dt>
                  <dd className="text-right text-[#FF5C35] font-medium">Open to 2026–2027 SWE &amp; AI Roles</dd>
                </div>
              </dl>

              {/* Magnetic Action Links with Single-Line SlotRollText */}
              <div
                id="studio-pass-links"
                className="relative z-10 mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center gap-5 text-xs font-medium"
              >
                <a
                  href={`mailto:${PORTFOLIO_DATA.profile.email}`}
                  aria-label="Email me"
                  className="group inline-flex items-center gap-1.5 rounded-full bg-[#F4F0E8] text-[#111215] px-4 py-2 hover:bg-[#C83E2B] hover:text-[#F4F0E8] transition-colors"
                >
                  <SlotRollText label="Email me" />
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href={PORTFOLIO_DATA.profile.socials[0].href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="group editorial-link text-[#F4F0E8] hover:text-[#C83E2B] pb-0.5"
                >
                  <SlotRollText label="GitHub" />
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href={PORTFOLIO_DATA.profile.socials[1].href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="group editorial-link text-[#F4F0E8] hover:text-[#C83E2B] pb-0.5"
                >
                  <SlotRollText label="LinkedIn" />
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
