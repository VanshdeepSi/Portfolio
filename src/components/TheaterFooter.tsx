import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { SlotRollText } from './SlotRollText';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  onNavigate?: (targetId: string) => void;
  onReplayIntro: () => void;
  onBackToTop: () => void;
}

const WORDMARK = 'VANSHDEEP'.split('');

export function TheaterFooter({ onNavigate, onReplayIntro, onBackToTop }: Props) {
  const [copied, setCopied] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [istClock, setIstClock] = useState('IST');

  const footerRef = useRef<HTMLElement>(null);
  const archPathRef = useRef<SVGPathElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  const pillWrapRef = useRef<HTMLDivElement>(null);
  const rippleRef = useRef<HTMLSpanElement>(null);
  const pillQuickX = useRef<((v: number) => void) | null>(null);
  const pillQuickY = useRef<((v: number) => void) | null>(null);

  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const charQuickYs = useRef<Array<((v: number) => void) | null>>([]);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    setIsTouch(mq.matches);
    const onChange = () => setIsTouch(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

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
    if (pillWrapRef.current) {
      pillQuickX.current = gsap.quickTo(pillWrapRef.current, 'x', { duration: 0.32, ease: 'power3.out' });
      pillQuickY.current = gsap.quickTo(pillWrapRef.current, 'y', { duration: 0.32, ease: 'power3.out' });
    }
    charQuickYs.current = charRefs.current.map((el) =>
      el ? gsap.quickTo(el, 'y', { duration: 0.38, ease: 'power3.out' }) : null
    );
  }, []);

  // Scroll-Scrubbed Architectural Horizon Curve & Lift from #F5F2EB into #08080A
  useEffect(() => {
    const footerEl = footerRef.current;
    const archPath = archPathRef.current;
    if (!footerEl || !archPath) return;

    const ctx = gsap.context(() => {
      const curveObj = { y: 4 };
      const updateArch = () => {
        archPath.setAttribute(
          'd',
          `M0 100 Q720 ${curveObj.y.toFixed(1)} 1440 100 L1440 100 L0 100 Z`
        );
      };
      updateArch();

      gsap.to(curveObj, {
        y: 98,
        ease: 'power2.out',
        onUpdate: updateArch,
        scrollTrigger: {
          trigger: footerEl,
          start: 'top 95%',
          end: 'top 25%',
          scrub: 0.5,
        },
      });
    }, footerEl);

    return () => ctx.revert();
  }, []);

  const handleCopyEmail = (e?: React.MouseEvent) => {
    e?.preventDefault();
    navigator.clipboard?.writeText(PORTFOLIO_DATA.profile.email).catch(() => {});
    setCopied(true);
    if (rippleRef.current) {
      gsap.fromTo(
        rippleRef.current,
        { scale: 1, opacity: 0.75 },
        { scale: 1.24, opacity: 0, duration: 0.55, ease: 'power2.out' }
      );
    }
    window.setTimeout(() => setCopied(false), 2400);
  };

  const handleWordmarkMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const mouseX = e.clientX;
    const sigma = 115;
    charRefs.current.forEach((el, idx) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const dist = mouseX - cx;
      const proximity = Math.exp(-(dist * dist) / (2 * sigma * sigma));
      charQuickYs.current[idx]?.(-16 * proximity);
      el.style.color = proximity > 0.45 ? '#e26d5c' : proximity > 0.18 ? '#FAF6F0' : '';
    });
  };

  const handleWordmarkLeave = () => {
    charRefs.current.forEach((el, idx) => {
      charQuickYs.current[idx]?.(0);
      if (el) el.style.color = '';
    });
  };

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="section-contain relative z-20 bg-[#F5F2EB] text-[#F4F0E8] -mt-px min-h-[min(100dvh,820px)] flex flex-col justify-between"
    >
      {/* Sleek Scroll-Scrubbed Architectural Horizon Arch Seam (#F5F2EB -> #08080A) */}
      <div className="relative h-11 md:h-14 w-full shrink-0 overflow-hidden pointer-events-none">
        <svg
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block h-full w-full"
        >
          <path
            ref={archPathRef}
            fill="#08080A"
            d="M0 100 Q720 4 1440 100 L1440 100 L0 100 Z"
          />
        </svg>
      </div>

      {/* Main Obsidian Closing Stage (Fits 100% in single 100dvh viewport with top nav clearance >= 88px) */}
      <div
        id="contact-obsidian-stage"
        onMouseMove={(e) => {
          if (!spotlightRef.current) return;
          const r = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - r.left;
          const y = e.clientY - r.top;
          spotlightRef.current.style.background = `radial-gradient(560px circle at ${x}px ${y}px, rgba(200, 62, 43, 0.12), transparent 65%)`;
        }}
        className="relative flex-1 flex flex-col justify-between bg-[#08080A] pt-14 md:pt-16 pb-6 md:pb-8 overflow-hidden"
      >
        <div
          ref={spotlightRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 flex flex-col justify-between px-6 md:px-14 lg:pr-24">
          {/* Compact Upper Split Editorial Arena */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start pb-6 md:pb-8 border-b border-white/15">
            {/* Left Column: Compact Headline + Sculpted Magnetic Copy Pill + Direct Email */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-5">
              <p id="footer-availability" className="text-sm text-[#A6A198]">
                Open to 2026–2027 SWE &amp; Applied AI roles
              </p>

              <h2
                id="footer-headline"
                className="font-display font-bold text-[clamp(2.3rem,4.3vw,4rem)] leading-[1.02] tracking-[-0.04em]"
              >
                Let’s build something
                <br />
                <span className="font-serif italic font-normal tracking-[-0.02em] text-[#C83E2B]">
                  unmistakably real.
                </span>
              </h2>

              <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2 sm:pt-3">
                <div
                  ref={pillWrapRef}
                  onMouseMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
                    const dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
                    pillQuickX.current?.(dx);
                    pillQuickY.current?.(dy);
                  }}
                  onMouseLeave={() => {
                    pillQuickX.current?.(0);
                    pillQuickY.current?.(0);
                  }}
                  className="relative inline-flex shrink-0 will-change-transform"
                >
                  <span
                    ref={rippleRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full border border-[#e26d5c] opacity-0"
                  />
                  <button
                    id="copy-email-pill"
                    type="button"
                    onClick={handleCopyEmail}
                    className={`group relative overflow-hidden inline-flex items-center gap-2.5 h-11 px-5 rounded-full text-xs font-medium tracking-[0.02em] transition-colors duration-300 focus:outline-none ${
                      copied
                        ? 'bg-[#C83E2B] text-[#FAF6F0]'
                        : 'bg-[#F4F0E8] text-[#08080A] hover:text-[#FAF6F0]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 rounded-full bg-[#C83E2B] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        copied ? 'translate-y-0' : 'translate-y-full group-hover:translate-y-0'
                      }`}
                    />
                    <span className="relative z-10 inline-flex items-center gap-2.5">
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C83E2B] group-hover:bg-[#FAF6F0] transition-colors duration-200 shrink-0" />
                          <SlotRollText label="Copy email" />
                          <Copy className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity duration-200 shrink-0" />
                        </>
                      )}
                    </span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <a
                    href={`mailto:${PORTFOLIO_DATA.profile.email}`}
                    onClick={handleCopyEmail}
                    className="editorial-link font-serif text-[1.125rem] sm:text-2xl leading-tight text-[#F4F0E8] hover:text-[#e26d5c] transition-colors pb-1"
                  >
                    {PORTFOLIO_DATA.profile.email}
                  </a>
                  <p className="text-[11px] text-[#78736C]">
                    {copied
                      ? 'Email copied to clipboard'
                      : isTouch
                        ? 'Tap button or address to copy'
                        : 'Click button or address to copy'}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Clean 2-Column Architectural Ledger + IST Readout + Back to Top */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-8">
              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#78736C] mb-3.5">
                  Navigate
                </p>
                <ul className="space-y-2 text-sm">
                  {[
                    { label: 'Works', targetId: 'work' },
                    { label: 'Archive', targetId: 'archive' },
                    { label: 'Stack', targetId: 'stack' },
                    { label: 'Journey', targetId: 'journey' },
                  ].map((item) => (
                    <li key={item.targetId}>
                      <button
                        type="button"
                        onClick={() => {
                          if (onNavigate) onNavigate(item.targetId);
                          else document.getElementById(item.targetId)?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="editorial-link text-[#F4F0E8]/80 hover:text-[#e26d5c] transition-colors pb-0.5"
                      >
                        <span>{item.label}</span>
                      </button>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      onClick={() => onReplayIntro()}
                      className="editorial-link text-[#D8C8AE] hover:text-[#e26d5c] transition-colors pb-0.5"
                    >
                      <SlotRollText label="Replay intro ↺" />
                    </button>
                  </li>
                </ul>
              </div>

              <div className="flex flex-col justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#78736C] mb-3.5">
                    Connect
                  </p>
                  <ul id="footer-social-links" className="space-y-2 text-sm">
                    {PORTFOLIO_DATA.profile.socials.map((s) => (
                      <li key={s.label}>
                        <a
                          href={s.href}
                          aria-label={s.label}
                          target={s.href.startsWith('http') ? '_blank' : undefined}
                          rel={s.href.startsWith('http') ? 'noreferrer' : undefined}
                          className="group editorial-link text-[#F4F0E8]/80 hover:text-[#e26d5c] transition-colors pb-0.5"
                        >
                          <SlotRollText label={s.label} />
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 space-y-1.5">
                  <p className="text-xs text-[#78736C] tabular-nums">
                    Patiala &amp; New Delhi · {istClock}
                  </p>
                  <button
                    id="back-to-top-btn"
                    type="button"
                    onClick={() => onBackToTop()}
                    className="group editorial-link text-xs font-medium text-[#e26d5c] hover:text-[#F4F0E8] transition-colors pb-0.5"
                  >
                    <SlotRollText label="Back to top ↑" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Centerpiece: Monumental Edge-to-Edge Cursor-Wave Wordmark + Copyright */}
          <div className="pt-5 md:pt-6">
            <div
              id="monumental-wordmark"
              onPointerMove={handleWordmarkMove}
              onPointerLeave={handleWordmarkLeave}
              className="flex items-center justify-between select-none cursor-default overflow-visible"
            >
              {WORDMARK.map((char, idx) => (
                <span
                  key={`${char}-${idx}`}
                  ref={(el) => {
                    charRefs.current[idx] = el;
                  }}
                  className="inline-block font-display font-bold text-[clamp(2.2rem,11.4vw,13.4rem)] leading-[0.84] tracking-[-0.04em] text-[#F4F0E8] transition-colors duration-200 will-change-transform"
                >
                  {char}
                </span>
              ))}
            </div>

            <div
              id="footer-copyright-row"
              className="pt-3 flex flex-wrap items-center justify-between gap-4 text-xs text-[#78736C]"
            >
              <span>© 2026 {PORTFOLIO_DATA.profile.name}</span>
              <span>Crafted for speed, precision &amp; longevity.</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
