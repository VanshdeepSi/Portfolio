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
  const colRefs = useRef<(HTMLDivElement | null)[]>([]);
  const colBarRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const spotRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const quoteEl = quoteRef.current;
    if (!section || !quoteEl) return;

    const mm = gsap.matchMedia();

    const setupWordReveal = (startPos: string, endPos: string, scrubVal: number) => {
      const words = wordRefs.current.filter((w): w is HTMLSpanElement => Boolean(w));
      if (words.length > 0) {
        gsap.fromTo(
          words,
          { filter: 'blur(4.5px)', opacity: 0.18, y: 12 },
          {
            filter: 'blur(0px)',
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

      const cols = colRefs.current.filter((c): c is HTMLDivElement => Boolean(c));
      const bars = colBarRefs.current.filter((b): b is HTMLSpanElement => Boolean(b));
      cols.forEach((col, i) => {
        gsap.fromTo(
          col,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            delay: i * 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: col,
              start: 'top 88%',
              once: true,
            },
          }
        );
        if (bars[i]) {
          gsap.fromTo(
            bars[i],
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.72,
              delay: i * 0.08 + 0.1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: col,
                start: 'top 88%',
                once: true,
              },
            }
          );
        }
      });
    };

    // Mobile & Desktop: both guarantee 100% sharp resolution by middle / upper-middle of screen
    mm.add('(max-width: 767px)', () => setupWordReveal('top 86%', 'top 28%', 0.35));
    mm.add('(min-width: 768px)', () => setupWordReveal('top 84%', 'top 28%', 0.4));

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

        {/* 3 Sculptural Hairline Architectural Columns with Cursor Spotlight Border Trace */}
        <div className="mt-16 border-t border-black/15 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-black/15">
          {DISCIPLINES.map((col, idx) => (
            <div
              key={col.num}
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
              className="group relative pt-8 pb-6 sm:px-8 first:sm:pl-0 last:sm:pr-0 transition-transform duration-300 hover:-translate-y-1 overflow-hidden"
            >
              {/* Left-to-right scroll-drawn accent hairline */}
              <span
                ref={(el) => {
                  colBarRefs.current[idx] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 right-0 h-[1.5px] bg-[#C83E2B]/65 origin-left"
                style={{ transform: 'scaleX(0)' }}
              />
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
