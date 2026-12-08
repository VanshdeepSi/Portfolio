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
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const spotRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const words = wordRefs.current.filter((w): w is HTMLSpanElement => Boolean(w));
      if (words.length > 0) {
        gsap.fromTo(
          words,
          { filter: 'blur(7px)', opacity: 0.16, y: 14 },
          {
            filter: 'blur(0px)',
            opacity: 1,
            y: 0,
            stagger: 0.045,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '.manifesto-block',
              start: 'top 82%',
              end: 'bottom 48%',
              scrub: 0.5,
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="thesis"
      ref={sectionRef}
      className="section-contain relative bg-[#F5F2EB] text-[#141312] overflow-hidden scroll-mt-24"
    >
      <div className="manifesto-block mx-auto max-w-[1440px] px-6 md:px-14 lg:pr-24 pt-24 md:pt-28 pb-24 md:pb-32">
        <p className="font-serif italic text-xl text-[#C83E2B] mb-6">Philosophy &amp; Standard</p>

        <h2 className="font-serif text-[clamp(2.4rem,5.8vw,5.4rem)] leading-[1.06] tracking-[-0.02em] max-w-5xl text-[#141312]">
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
