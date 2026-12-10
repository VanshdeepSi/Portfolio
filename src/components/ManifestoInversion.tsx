import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const MANIFESTO_TOKENS = [
  { text: 'Good', accent: false },
  { text: 'software', accent: false },
  { text: 'should', accent: false },
  { text: 'feel', accent: false },
  { text: 'effortless', accent: false },
  { text: '—', accent: false, br: true },
  { text: 'fast', accent: false },
  { text: 'underneath,', accent: false },
  { text: 'thoughtful', accent: false },
  { text: 'on', accent: false },
  { text: 'the', accent: false },
  { text: 'surface,', accent: false, br: true },
  { text: 'and', accent: false },
  { text: 'built', accent: true },
  { text: 'to', accent: true },
  { text: 'last.', accent: true },
];

const DISCIPLINES = [
  {
    num: '01',
    title: 'Education',
    headline: 'B.E. Electronics & Computer Engineering, TIET ’29',
    sub: 'Computer architecture, C++ algorithms, embedded systems & ML foundations across Patiala & New Delhi.',
  },
  {
    num: '02',
    title: 'Web & Motion',
    headline: 'React, Next.js, TypeScript, Three.js & GSAP',
    sub: 'Custom WebGL shaders, scroll choreography, hardware-accelerated interfaces & OpenAPI storefronts.',
  },
  {
    num: '03',
    title: 'Applied AI & Systems',
    headline: 'Python, PyTorch, XGBoost & Edge APIs',
    sub: 'Grad-CAM surface vision, real-time landslide prediction engines & automated Cloudflare Workers backends.',
  },
] as const;

export function ManifestoInversion() {
  const sectionRef = useRef<HTMLElement>(null);
  const quoteRef = useRef<HTMLHeadingElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pillarsWrapRef = useRef<HTMLDivElement>(null);
  const topRuleRef = useRef<HTMLSpanElement>(null);
  const vDiv1Ref = useRef<HTMLSpanElement>(null);
  const vDiv2Ref = useRef<HTMLSpanElement>(null);
  const colRefs = useRef<(HTMLDivElement | null)[]>([]);
  const spotRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const quoteEl = quoteRef.current;
    const pillarsWrap = pillarsWrapRef.current;
    if (!section || !quoteEl || !pillarsWrap) return;

    const mm = gsap.matchMedia();

    const setupTimeline = (startPos: string, endPos: string, scrubVal: number, wingOffset: number, useBlur: boolean) => {
      const words = wordRefs.current.filter((w): w is HTMLSpanElement => Boolean(w));
      if (words.length > 0) {
        gsap.fromTo(
          words,
          useBlur ? { filter: 'blur(4.5px)', opacity: 0.18, y: 12 } : { opacity: 0.16, y: 14 },
          {
            ...(useBlur ? { filter: 'blur(0px)' } : {}),
            opacity: 1,
            y: 0,
            stagger: 0.04,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: quoteEl,
              start: startPos,
              end: endPos,
              scrub: scrubVal,
            },
          }
        );
      }

      // 3-Column Pillars Symmetrical Converging Choreography
      const leftCol = colRefs.current[0];
      const midCol = colRefs.current[1];
      const rightCol = colRefs.current[2];
      const topRule = topRuleRef.current;
      const div1 = vDiv1Ref.current;
      const div2 = vDiv2Ref.current;

      const convTl = gsap.timeline({
        scrollTrigger: {
          trigger: pillarsWrap,
          start: 'top 90%',
          end: 'top 58%',
          scrub: 0.75,
        },
      });

      if (topRule) {
        convTl.fromTo(
          topRule,
          { scaleX: 0, transformOrigin: 'center center' },
          { scaleX: 1, ease: 'power2.out', duration: 0.85 },
          0
        );
      }

      if (midCol) {
        convTl.fromTo(
          midCol,
          { x: 0, scale: 0.95, y: 18, opacity: 0.25 },
          { x: 0, scale: 1, y: 0, opacity: 1, ease: 'power2.out', duration: 0.9 },
          0
        );
      }

      if (leftCol) {
        convTl.fromTo(
          leftCol,
          { x: -wingOffset, opacity: 0 },
          { x: 0, opacity: 1, ease: 'power3.out', duration: 1 },
          0.04
        );
      }

      if (rightCol) {
        convTl.fromTo(
          rightCol,
          { x: wingOffset, opacity: 0 },
          { x: 0, opacity: 1, ease: 'power3.out', duration: 1 },
          0.04
        );
      }

      const divs = [div1, div2].filter((d): d is HTMLSpanElement => Boolean(d));
      if (divs.length > 0) {
        convTl.fromTo(
          divs,
          { scaleY: 0, transformOrigin: 'top center' },
          { scaleY: 1, ease: 'power2.out', duration: 0.55 },
          0.45
        );
      }
    };

    // Mobile (< 768px): pure GPU opacity + translateY for locked 120fps touch scrolling; Desktop: blur-to-sharp
    mm.add('(max-width: 767px)', () => setupTimeline('top 86%', 'top 28%', 0.35, 48, false));
    mm.add('(min-width: 768px)', () => setupTimeline('top 84%', 'top 28%', 0.4, 140, true));

    return () => mm.revert();
  }, []);

  return (
    <section
      id="thesis"
      ref={sectionRef}
      className="section-contain relative bg-[#F5F2EB] text-[#141312] overflow-hidden scroll-mt-24"
    >
      <div className="manifesto-block mx-auto max-w-[1440px] px-6 md:px-14 lg:pr-24 pt-24 md:pt-28 pb-24 md:pb-32">
        <p className="font-serif italic text-xl text-[#C83E2B] mb-6">Philosophy &amp; Standard</p>

        <h2
          ref={quoteRef}
          className="font-serif text-[clamp(2.2rem,5.15vw,4.85rem)] leading-[1.06] tracking-[-0.02em] max-w-5xl text-[#141312]"
        >
          {MANIFESTO_TOKENS.map((tok, idx) => (
            <span key={idx}>
              <span
                ref={(el) => {
                  wordRefs.current[idx] = el;
                }}
                className={`inline-block mr-[0.23em] will-change-[filter,transform,opacity] ${
                  tok.accent ? 'italic text-[#C83E2B]' : ''
                }`}
              >
                {tok.text}
              </span>
              {tok.br && <br className="hidden sm:inline" />}
            </span>
          ))}
        </h2>

        {/* 3 Converging Architectural Columns with Symmetrical Top Rule & Vertical Hairlines */}
        <div
          id="thesis-pillars-grid"
          ref={pillarsWrapRef}
          className="relative mt-16 overflow-x-clip grid grid-cols-1 sm:grid-cols-3"
        >
          {/* Center-out Top Horizontal Hairline */}
          <span
            ref={topRuleRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-black/15 will-change-transform"
          />

          {/* Vertical Hairline Dividers (draw downward as outer columns lock) */}
          <span
            ref={vDiv1Ref}
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute top-0 bottom-0 left-1/3 w-[1px] bg-black/15 will-change-transform"
          />
          <span
            ref={vDiv2Ref}
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute top-0 bottom-0 left-2/3 w-[1px] bg-black/15 will-change-transform"
          />

          {DISCIPLINES.map((col, idx) => (
            <div
              key={col.num}
              data-pillar-col={idx}
              ref={(el) => {
                colRefs.current[idx] = el;
              }}
              onMouseMove={(e) => {
                const spot = spotRefs.current[idx];
                if (!spot) return;
                const r = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - r.left;
                const y = e.clientY - r.top;
                spot.style.opacity = '1';
                spot.style.background = `radial-gradient(280px circle at ${x}px ${y}px, rgba(200, 62, 43, 0.14), transparent 70%)`;
              }}
              onMouseLeave={() => {
                const spot = spotRefs.current[idx];
                if (spot) spot.style.opacity = '0';
              }}
              className="group relative pt-8 pb-6 border-b sm:border-b-0 border-black/15 last:border-b-0 sm:px-8 first:sm:pl-0 last:sm:pr-0 transition-transform duration-300 hover:-translate-y-1 overflow-hidden will-change-transform"
            >
              <div
                ref={(el) => {
                  spotRefs.current[idx] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
              />

              <div className="relative z-10 flex items-baseline justify-between mb-4">
                <span className="font-serif italic text-xl text-[#C83E2B]">{col.title}</span>
                <span className="font-serif text-5xl leading-none text-[#141312]/[0.08] group-hover:text-[#C83E2B]/25 transition-colors select-none">
                  {col.num}
                </span>
              </div>

              <p className="relative z-10 text-base font-semibold text-[#141312] leading-snug">
                {col.headline}
              </p>
              <p className="relative z-10 text-sm text-[#5C5852] leading-relaxed mt-2">
                {col.sub}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
