import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { SlotRollText } from './SlotRollText';

interface Props {
  onReplayIntro: () => void;
  onBackToTop: () => void;
}

export function TheaterFooter({ onReplayIntro, onBackToTop }: Props) {
  const [copied, setCopied] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    setIsTouch(mq.matches);
    const onChange = () => setIsTouch(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    navigator.clipboard?.writeText(PORTFOLIO_DATA.profile.email).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  return (
    <footer
      id="contact"
      onMouseMove={(e) => {
        if (!spotlightRef.current) return;
        const r = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        spotlightRef.current.style.background = `radial-gradient(560px circle at ${x}px ${y}px, rgba(200, 62, 43, 0.14), transparent 65%)`;
      }}
      className="section-contain relative z-0 lg:sticky lg:bottom-0 bg-[#080809] text-[#F4F0E8] min-h-[82vh] flex flex-col justify-between pt-28 md:pt-36 pb-14 overflow-hidden"
    >
      {/* Interactive Cursor Spotlight */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 flex flex-col justify-between px-6 md:px-14 lg:pr-24 space-y-12">
        <div className="space-y-8 my-auto">
          <p className="text-sm text-[#A6A198]">Open to 2026–2027 SWE &amp; Applied AI roles</p>

          <h2
            id="footer-headline"
            className="font-display font-bold text-[clamp(2.5rem,6.2vw,6.2rem)] leading-[0.96] tracking-[-0.04em]"
          >
            Let’s build something
            <br />
            <span className="font-serif italic font-normal tracking-[-0.02em] text-[#C83E2B]">
              unmistakably real.
            </span>
          </h2>

          {/* Massive Interactive Email Link with Instant Copy Burst */}
          <div className="relative flex flex-wrap items-baseline gap-x-6 gap-y-3 pt-2">
            <a
              href={`mailto:${PORTFOLIO_DATA.profile.email}`}
              onClick={handleCopyEmail}
              className="editorial-link font-serif text-[clamp(1.6rem,3.9vw,3.35rem)] leading-tight text-[#F4F0E8] hover:text-[#C83E2B] transition-colors pb-1"
            >
              {PORTFOLIO_DATA.profile.email}
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className={`rounded-full px-3.5 py-1 text-xs font-medium transition-[background-color,color,transform] duration-200 ${
                copied
                  ? 'bg-[#C83E2B] text-[#FAF6F0] scale-105'
                  : 'text-[#A6A198] hover:text-[#F4F0E8]'
              }`}
            >
              {copied ? 'Copied ✓' : isTouch ? 'Tap to copy' : 'Click to copy'}
            </button>
          </div>
        </div>

        {/* Sleek Bottom Footer Bar */}
        <div className="pt-8 border-t border-white/15 flex flex-wrap items-center justify-between gap-6 text-sm text-[#A6A198]">
          <div id="footer-social-links" className="flex flex-wrap gap-7">
            {PORTFOLIO_DATA.profile.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                target={s.href.startsWith('http') ? '_blank' : undefined}
                rel={s.href.startsWith('http') ? 'noreferrer' : undefined}
                className="group editorial-link hover:text-[#F4F0E8] transition-colors pb-0.5"
              >
                <SlotRollText label={s.label} />
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <span className="text-[#78736C]">© 2026 {PORTFOLIO_DATA.profile.name}</span>
            <button
              type="button"
              onClick={() => {
                onReplayIntro();
              }}
              className="group editorial-link hover:text-[#F4F0E8] transition-colors pb-0.5"
            >
              <SlotRollText label="Replay intro ↺" />
            </button>
            <button
              id="back-to-top-btn"
              type="button"
              onClick={() => {
                onBackToTop();
              }}
              className="group editorial-link hover:text-[#F4F0E8] transition-colors pb-0.5"
            >
              <SlotRollText label="Back to top ↑" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
