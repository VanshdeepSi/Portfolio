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
  const hairlineFillRef = useRef<HTMLSpanElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const copiedRef = useRef(false);
  const hoveringEmailRef = useRef(false);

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
    charQuickYs.current = charRefs.current.map((el) =>
      el ? gsap.quickTo(el, 'y', { duration: 0.38, ease: 'power3.out' }) : null
    );
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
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
    const email = PORTFOLIO_DATA.profile.email;
    const fallbackCopy = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = email;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        // Ignore clipboard fallback errors
      }
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copiedRef.current = true;
    setCopied(true);

    const fill = hairlineFillRef.current;
    if (fill) {
      gsap.killTweensOf(fill);
      gsap.set(fill, { scaleX: 1, transformOrigin: 'left center' });
      gsap.to(fill, { scaleX: 0, duration: 2.0, ease: 'none' });
    }

    copyTimerRef.current = window.setTimeout(() => {
      copiedRef.current = false;
      setCopied(false);
      copyTimerRef.current = null;
      if (hairlineFillRef.current && hoveringEmailRef.current) {
        gsap.to(hairlineFillRef.current, {
          scaleX: 1,
          duration: 0.35,
          ease: 'power3.out',
        });
      }
    }, 2000);
  };

  const handleEmailHover = (entering: boolean) => {
    hoveringEmailRef.current = entering;
    if (copiedRef.current || !hairlineFillRef.current) return;
    gsap.killTweensOf(hairlineFillRef.current);
    gsap.to(hairlineFillRef.current, {
      scaleX: entering ? 1 : 0,
      duration: entering ? 0.4 : 0.35,
      ease: entering ? 'power3.out' : 'power2.out',
    });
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
            {/* Left Column: Compact Headline + Monumental Typographic Click-to-Copy Email */}
            <div className="lg:col-span-7">
              <p id="footer-availability" className="text-sm text-[#A6A198]">
                Open to 2026–2027 SWE &amp; Applied AI roles
              </p>

              <h2
                id="footer-headline"
                className="mt-4 sm:mt-5 font-display font-bold text-[clamp(2.3rem,4.3vw,4rem)] leading-[1.02] tracking-[-0.04em]"
              >
                Let’s build something
                <br />
                <span className="font-serif italic font-normal tracking-[-0.02em] text-[#C83E2B]">
                  unmistakably real.
                </span>
              </h2>

              <div className="mt-6 md:mt-7">
                <button
                  id="footer-copy-email-btn"
                  type="button"
                  onClick={handleCopyEmail}
                  onMouseEnter={() => handleEmailHover(true)}
                  onMouseLeave={() => handleEmailHover(false)}
                  aria-label={`Copy email address ${PORTFOLIO_DATA.profile.email}`}
                  className="group inline-flex max-w-full flex-col items-start text-left cursor-pointer touch-manipulation focus:outline-none"
                >
                  <span className="block font-sans font-medium tracking-[-0.025em] leading-none text-[#F4F0E8] transition-colors duration-200 [@media(hover:hover)]:group-hover:text-[#FAF6F0] whitespace-nowrap text-[clamp(1.18rem,5.4vw,1.5rem)] md:text-[clamp(1.5rem,2.75vw,2.45rem)]">
                    {PORTFOLIO_DATA.profile.email}
                  </span>

                  {/* Animated Signature Hairline Track */}
                  <span
                    aria-hidden="true"
                    className="relative mt-2.5 block h-[1px] w-full overflow-hidden bg-[#F4F0E8]/20"
                  >
                    <span
                      ref={hairlineFillRef}
                      className="block h-full w-full bg-[#e26d5c] origin-left scale-x-0 will-change-transform"
                    />
                  </span>

                  {/* Kinetic Masked Status Label (Click/Tap to copy -> Copied) */}
                  <span
                    aria-live="polite"
                    className="mt-2 block h-[1.35em] overflow-hidden text-[11px] md:text-xs font-medium tracking-[0.04em] leading-[1.35em]"
                  >
                    <span className="flex flex-col">
                      <span
                        className={`inline-flex h-[1.35em] shrink-0 items-center gap-1.5 transition-all duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          copied
                            ? '-translate-y-full opacity-0'
                            : 'translate-y-0 text-[#F4F0E8]/55 [@media(hover:hover)]:group-hover:text-[#F4F0E8]/90'
                        }`}
                      >
                        <Copy className="w-3 h-3 shrink-0" />
                        <span>{isTouch ? 'Tap to copy' : 'Click to copy'}</span>
                      </span>
                      <span
                        className={`inline-flex h-[1.35em] shrink-0 items-center gap-1.5 text-[#e26d5c] transition-all duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          copied ? '-translate-y-full opacity-100' : 'translate-y-0 opacity-0'
                        }`}
                      >
                        <Check className="w-3 h-3 shrink-0" />
                        <span>Copied</span>
                      </span>
                    </span>
                  </span>
                </button>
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
                        }}
                        className="editorial-link touch-manipulation text-[#F4F0E8]/80 [@media(hover:hover)]:hover:text-[#e26d5c] transition-colors pb-0.5"
                      >
                        <span>{item.label}</span>
                      </button>
                    </li>
                  ))}
                  <li>
                    <button
                      id="replay-intro-btn"
                      type="button"
                      onClick={() => onReplayIntro()}
                      className="group editorial-link touch-manipulation text-[#D8C8AE] [@media(hover:hover)]:hover:text-[#e26d5c] transition-colors pb-0.5"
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
                          className="group editorial-link touch-manipulation text-[#F4F0E8]/80 [@media(hover:hover)]:hover:text-[#e26d5c] transition-colors pb-0.5"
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
                    className="group editorial-link touch-manipulation py-1 -my-1 text-xs font-medium text-[#e26d5c] [@media(hover:hover)]:hover:text-[#F4F0E8] transition-colors"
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
