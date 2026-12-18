import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { SlotRollText } from './SlotRollText';

export interface NavChapter {
  id: string;
  targetId: string;
  label: string;
}

export const NAV_ITEMS: NavChapter[] = [
  { id: 'work', targetId: 'work', label: 'Work' },
  { id: 'archive', targetId: 'archive', label: 'Archive' },
  { id: 'stack', targetId: 'stack', label: 'Stack' },
  { id: 'journey', targetId: 'journey', label: 'Journey' },
  { id: 'contact', targetId: 'contact', label: 'Contact' },
];

interface Props {
  activeSection: string;
  subscribeScroll: (cb: (progress: number, velocity: number) => void) => () => void;
  isCompact: boolean;
  polarity: 'dark' | 'light';
  accentColor: string;
  onNavigate: (targetId: string) => void;
}

export function FloatingNavbar({
  activeSection,
  subscribeScroll,
  isCompact,
  polarity,
  accentColor,
  onNavigate,
}: Props) {
  const progressCircleRef = useRef<SVGCircleElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [istClock, setIstClock] = useState('');

  const ringRadius = 13;
  const ringCirc = 2 * Math.PI * ringRadius;

  useEffect(() => {
    return subscribeScroll((p) => {
      if (progressCircleRef.current) {
        const dashOffset = ringCirc * (1 - Math.min(1, Math.max(0, p)));
        progressCircleRef.current.style.strokeDashoffset = dashOffset.toFixed(2);
      }
    });
  }, [subscribeScroll, ringCirc]);

  useEffect(() => {
    const update = () => {
      try {
        const fmt = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date());
        setIstClock(`Patiala · ${fmt} IST`);
      } catch {
        setIstClock('Patiala · IST');
      }
    };
    update();
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
  }, []);

  const currentLabel =
    activeSection === 'hero-stage'
      ? 'Intro'
      : activeSection === 'thesis'
        ? 'Thesis'
        : NAV_ITEMS.find((n) => n.id === activeSection)?.label ?? 'Index';

  const handleLinkClick = (targetId: string) => {
    setMobileMenuOpen(false);
    onNavigate(targetId);
  };

  const isLight = polarity === 'light';

  return (
    <>
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-[110] px-4 sm:px-8 pt-3.5 flex justify-center">
        <div
          id="morphing-dynamic-nav"
          className={`pointer-events-auto flex items-center justify-between gap-4 [transform:translateZ(0)] transition-[background-color,color,border-color,max-width,padding,box-shadow,border-radius] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isCompact
              ? isLight
                ? 'w-full max-w-[820px] rounded-full bg-[#FAF7F0]/90 backdrop-blur-md border border-black/15 text-[#141312] px-4 sm:px-5 py-2 shadow-[0_12px_36px_rgba(20,19,18,0.10)]'
                : 'w-full max-w-[820px] rounded-full bg-[#111113]/85 backdrop-blur-md border border-white/15 text-[#F4F0E8] px-4 sm:px-5 py-2 shadow-[0_16px_44px_rgba(0,0,0,0.65)]'
              : isLight
                ? 'w-full max-w-[1440px] rounded-none bg-transparent text-[#141312] px-2 sm:px-6 py-2'
                : 'w-full max-w-[1440px] rounded-none bg-transparent text-[#F4F0E8] px-2 sm:px-6 py-2'
          }`}
        >
          {/* Left: Custom Geometric VSB Mark + Circular Page Progress Ring */}
          <button
            type="button"
            onClick={() => handleLinkClick('hero-stage')}
            className="flex items-center gap-3 text-left group shrink-0"
          >
            <div className="relative flex h-9 w-9 items-center justify-center">
              <svg className="absolute inset-0 h-9 w-9 -rotate-90" viewBox="0 0 34 34">
                <circle
                  cx="17"
                  cy="17"
                  r={ringRadius}
                  fill="none"
                  stroke={isLight ? '#141312' : '#F4F0E8'}
                  strokeOpacity="0.16"
                  strokeWidth="1.5"
                />
                <circle
                  ref={progressCircleRef}
                  cx="17"
                  cy="17"
                  r={ringRadius}
                  fill="none"
                  stroke={accentColor}
                  strokeWidth="1.8"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringCirc}
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-[10px] font-bold tracking-[-0.02em]">VSB</span>
            </div>

            {!isCompact && (
              <span className="hidden sm:inline text-sm font-medium tracking-[-0.02em]">
                Vanshdeep
              </span>
            )}
          </button>

          {/* Desktop Center Nav Links with Vertical Slot-Roll Hover + Magnetic Pill */}
          <nav className="hidden md:flex items-center gap-1.5 text-[13px] font-medium">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  onClick={() => handleLinkClick(item.targetId)}
                  className={`group relative px-3.5 py-1.5 rounded-full touch-manipulation transition-[background-color,color,box-shadow] duration-300 ${
                    active
                      ? isLight
                        ? 'bg-[#141312] text-[#FAF7F0] shadow-sm'
                        : 'bg-[#F4F0E8] text-[#070708] shadow-sm'
                      : isLight
                        ? 'text-[#4D4A45] [@media(hover:hover)]:hover:text-[#141312]'
                        : 'text-[#A6A198] [@media(hover:hover)]:hover:text-[#F4F0E8]'
                  }`}
                >
                  <SlotRollText
                    label={item.label}
                    italicClassName="font-serif italic text-[14px]"
                  />
                </button>
              );
            })}
          </nav>

          {/* Mobile Active Section Label */}
          <div className="flex md:hidden items-center gap-2 text-xs font-medium">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: accentColor }}
            />
            <span>{currentLabel}</span>
          </div>

          {/* Right: Live Pulsing IST Clock + Mobile Menu */}
          <div className="flex items-center gap-3 shrink-0">
            {!isCompact && (
              <span
                className={`hidden lg:inline-flex items-center gap-2 text-xs tabular-nums ${
                  isLight ? 'text-[#5C5852]' : 'text-[#A6A198]'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] animate-pulse" />
                <span>{istClock}</span>
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((v) => !v);
              }}
              aria-label="Toggle navigation menu"
              className={`md:hidden inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
                isLight ? 'border-black/20' : 'border-white/20'
              }`}
            >
              <span>Menu</span>
              <Menu className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Editorial Menu */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation Menu"
          className="fixed inset-0 z-[170] bg-[#070708] text-[#F4F0E8] flex flex-col justify-between p-6"
        >
          <div className="flex items-center justify-between border-b border-white/15 pb-4">
            <span className="text-base font-medium">Vanshdeep Singh Bagga</span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-1.5 border border-white/25 rounded-full px-3.5 py-1.5 text-xs font-medium"
            >
              <span>Close</span>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-4 my-auto">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.targetId)}
                className="w-full text-left flex items-baseline justify-between border-b border-white/10 pb-3.5 group touch-manipulation"
              >
                <span className="font-serif text-4xl [@media(hover:hover)]:group-hover:text-[#C83E2B] transition-colors">
                  {item.label}
                </span>
              </button>
            ))}
          </div>

          <div className="text-xs text-[#A6A198] flex justify-between">
            <span>{PORTFOLIO_DATA.profile.location}</span>
            <span>{PORTFOLIO_DATA.profile.email}</span>
          </div>
        </div>
      )}
    </>
  );
}
