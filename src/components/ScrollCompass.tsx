import { useEffect, useRef, useState } from 'react';
import { PORTFOLIO_DATA } from '../data/portfolio';

const FEATURED_COUNT = String(PORTFOLIO_DATA.projects.filter((p) => p.featured).length).padStart(2, '0');
const TOTAL_COUNT = String(PORTFOLIO_DATA.projects.length).padStart(2, '0');

const CHAPTERS = [
  {
    idx: '01',
    label: 'Intro',
    detail: 'Hero & Studio Light',
    targetId: 'hero-stage',
    start: 0.0,
    end: 0.13,
  },
  {
    idx: '02',
    label: 'Thesis',
    detail: 'Engineering Philosophy',
    targetId: 'thesis',
    start: 0.17,
    end: 0.29,
  },
  {
    idx: '03',
    label: 'Selected Works',
    detail: `${FEATURED_COUNT} Featured Builds`,
    targetId: 'work',
    start: 0.29,
    end: 0.56,
  },
  {
    idx: '04',
    label: 'Selected Archive',
    detail: `${TOTAL_COUNT} Shipped Systems`,
    targetId: 'archive',
    start: 0.56,
    end: 0.72,
  },
  {
    idx: '05',
    label: 'Gravity Lab',
    detail: 'Interactive Stack Physics',
    targetId: 'stack',
    start: 0.72,
    end: 0.85,
  },
  {
    idx: '06',
    label: 'Journey & Pass',
    detail: 'TIET ’29 · Experience',
    targetId: 'journey',
    start: 0.85,
    end: 0.94,
  },
  {
    idx: '07',
    label: 'Contact',
    detail: 'Direct Transmission',
    targetId: 'contact',
    start: 0.94,
    end: 1.0,
  },
] as const;

interface Props {
  subscribeScroll: (cb: (progress: number, velocity: number) => void) => () => void;
  polarity: 'dark' | 'light';
  accentColor: string;
  onNavigate: (targetId: string) => void;
  onScrub: (ratio: number) => void;
}

export function ScrollCompass({
  subscribeScroll,
  polarity,
  accentColor,
  onNavigate,
  onScrub,
}: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const bracketRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const panelPctRef = useRef<HTMLSpanElement>(null);
  const draggingRef = useRef(false);
  const prevChapterRef = useRef(0);

  const [hovered, setHovered] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);

  const mapHeight = 228;
  const bracketHeight = 28;

  // Zero-Re-Render Direct DOM Scroll Telemetry Updates
  useEffect(() => {
    return subscribeScroll((rawP) => {
      const clamped = Math.min(1, Math.max(0, rawP));
      const yPos = clamped * (mapHeight - bracketHeight);

      if (bracketRef.current) {
        bracketRef.current.style.transform = `translate3d(0, ${yPos.toFixed(1)}px, 0)`;
      }

      const pct = `${Math.round(clamped * 100)
        .toString()
        .padStart(2, '0')}%`;
      if (pctRef.current) pctRef.current.textContent = pct;
      if (panelPctRef.current) panelPctRef.current.textContent = pct;

      let nextIdx = 0;
      for (let i = 0; i < CHAPTERS.length; i++) {
        if (clamped >= CHAPTERS[i].start - 0.01) nextIdx = i;
      }
      if (nextIdx !== prevChapterRef.current) {
        prevChapterRef.current = nextIdx;
        setActiveChapterIdx(nextIdx);
      }
    });
  }, [subscribeScroll]);

  useEffect(() => {
    const scrubFromClientY = (clientY: number) => {
      const mapEl = mapRef.current;
      if (!mapEl) return;
      const rect = mapEl.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / Math.max(1, rect.height)));
      onScrub(ratio);
    };

    const onMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      scrubFromClientY(e.clientY);
    };

    const onUp = () => {
      draggingRef.current = false;
      setDragging(false);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [onScrub]);

  const handleMapPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    setDragging(true);
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)));
    onScrub(ratio);
  };

  const handleMapHoverMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)));
    const idx = CHAPTERS.findIndex((c) => ratio >= c.start && ratio <= c.end);
    setHoverIdx(idx >= 0 ? idx : Math.min(CHAPTERS.length - 1, Math.floor(ratio * CHAPTERS.length)));
  };

  const isLight = polarity === 'light';
  const strokeBase = isLight ? 'rgba(20, 19, 18, 0.42)' : 'rgba(244, 240, 232, 0.44)';
  const strokeActive = isLight ? 'rgba(20, 19, 18, 0.92)' : 'rgba(244, 240, 232, 0.95)';
  const expanded = hovered || dragging;
  const focusChapIdx = hoverIdx !== null ? hoverIdx : activeChapterIdx;

  return (
    <aside
      id="right-page-minimap"
      aria-label="Live Architectural Page Minimap"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setHoverIdx(null);
      }}
      className="hidden lg:flex fixed right-4 top-1/2 -translate-y-1/2 z-[115] items-center select-none"
    >
      {/* Expanded Detailed Architectural Chapter Index on Hover/Drag */}
      <div
        id="minimap-detailed-panel"
        className={`absolute right-full mr-3 top-1/2 -translate-y-1/2 w-[238px] rounded-xl px-4 py-3.5 transform-gpu transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-right ${
          isLight
            ? 'bg-[#FAF8F3]/98 border border-[#141312]/16 text-[#141312] shadow-[0_18px_48px_rgba(20,19,18,0.14)]'
            : 'bg-[#0E0E10]/96 border border-[#F4F0E8]/18 text-[#F4F0E8] shadow-[0_20px_54px_rgba(0,0,0,0.72)]'
        } ${
          expanded
            ? 'opacity-100 scale-100 translate-x-0 pointer-events-auto'
            : 'opacity-0 scale-95 translate-x-2 pointer-events-none'
        }`}
      >
        <div
          className="flex items-center justify-between border-b pb-2 mb-2.5 text-[10px] font-medium tracking-[0.06em] uppercase tabular-nums opacity-65"
          style={{ borderColor: isLight ? 'rgba(20,19,18,0.12)' : 'rgba(244,240,232,0.12)' }}
        >
          <span>Page Index</span>
          <span ref={panelPctRef} style={{ color: accentColor }}>
            00%
          </span>
        </div>

        <div className="space-y-1">
          {CHAPTERS.map((chap, idx) => {
            const isCurrent = idx === activeChapterIdx;
            const isFocused = idx === hoverIdx;
            return (
              <button
                key={chap.targetId}
                type="button"
                onMouseEnter={() => setHoverIdx(idx)}
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate(chap.targetId);
                }}
                className={`w-full flex items-center justify-between gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors ${
                  isCurrent || isFocused
                    ? isLight
                      ? 'bg-[#141312]/[0.06]'
                      : 'bg-[#F4F0E8]/[0.08]'
                    : 'hover:bg-current/[0.04]'
                }`}
              >
                <div className="flex items-baseline gap-2 min-w-0">
                  <span
                    className="text-[10px] font-medium tabular-nums shrink-0"
                    style={{
                      color: isCurrent ? accentColor : undefined,
                      opacity: isCurrent ? 1 : 0.5,
                    }}
                  >
                    {chap.idx}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-xs leading-tight truncate ${
                        isCurrent ? 'font-semibold' : 'font-medium opacity-85'
                      }`}
                    >
                      {chap.label}
                    </div>
                    <div className="text-[10px] leading-tight truncate opacity-55 mt-0.5">
                      {chap.detail}
                    </div>
                  </div>
                </div>
                {isCurrent && (
                  <span
                    className="h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: accentColor }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* High-Contrast Architectural Minimap Surface (Enlarges 1.22x on Hover) */}
      <div
        id="minimap-surface-card"
        className={`flex flex-col items-center rounded-xl px-1.5 py-2.5 transform-gpu transition-[transform,background-color,border-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-right ${
          isLight
            ? 'bg-[#FAF8F3]/92 border border-[#141312]/18 text-[#141312] shadow-[0_8px_24px_rgba(20,19,18,0.12)]'
            : 'bg-[#0C0C0E]/86 border border-[#F4F0E8]/20 text-[#F4F0E8] shadow-[0_10px_28px_rgba(0,0,0,0.62)]'
        } ${expanded ? 'scale-[1.22]' : 'scale-100'}`}
      >
        {/* Live Structural Wireframe Minimap (32px x 228px) */}
        <div
          ref={mapRef}
          onPointerDown={handleMapPointerDown}
          onMouseMove={handleMapHoverMove}
          title="Click or drag vertically to scrub"
          className="relative cursor-ns-resize"
          style={{ width: '32px', height: `${mapHeight}px` }}
        >
          <svg viewBox="0 0 34 228" className="h-full w-full overflow-visible">
            {/* 1. Intro / Hero Block */}
            <g
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('hero-stage');
              }}
              stroke={focusChapIdx === 0 ? strokeActive : strokeBase}
              strokeWidth={focusChapIdx === 0 ? '1.35' : '1'}
              fill="none"
              className="cursor-pointer transition-colors"
            >
              <line x1="6" y1="5" x2="28" y2="5" />
              <line x1="17" y1="8" x2="17" y2="21" />
              <line x1="9" y1="24" x2="25" y2="24" />
            </g>

            {/* 2. Marquee Dashed Bars */}
            <g stroke={strokeBase} strokeWidth="0.9" strokeDasharray="2 2">
              <line x1="3" y1="33" x2="31" y2="33" />
              <line x1="3" y1="37" x2="31" y2="37" />
            </g>

            {/* 3. Thesis Block */}
            <g
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('thesis');
              }}
              stroke={focusChapIdx === 1 ? strokeActive : strokeBase}
              strokeWidth={focusChapIdx === 1 ? '1.35' : '1'}
              className="cursor-pointer transition-colors"
            >
              <line x1="5" y1="45" x2="27" y2="45" />
              <line x1="5" y1="49" x2="22" y2="49" />
              <line x1="5" y1="53" x2="25" y2="53" />
              <line x1="6" y1="59" x2="11" y2="59" />
              <line x1="14" y1="59" x2="19" y2="59" />
              <line x1="22" y1="59" x2="27" y2="59" />
            </g>

            {/* 4. Selected Works 5 Framed Blocks */}
            <g
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('work');
              }}
              stroke={focusChapIdx === 2 ? strokeActive : strokeBase}
              strokeWidth={focusChapIdx === 2 ? '1.25' : '0.95'}
              fill="none"
              className="cursor-pointer transition-colors"
            >
              {[0, 1, 2, 3, 4].map((n) => (
                <rect key={n} x="5" y={70 + n * 10} width="24" height="7" rx="0.8" />
              ))}
            </g>

            {/* 5. Selected Archive 6 Row Hairlines */}
            <g
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('archive');
              }}
              stroke={focusChapIdx === 3 ? strokeActive : strokeBase}
              strokeWidth={focusChapIdx === 3 ? '1.3' : '0.95'}
              className="cursor-pointer transition-colors"
            >
              {[0, 1, 2, 3, 4, 5].map((r) => (
                <line key={r} x1="4" y1={129 + r * 5.6} x2="30" y2={129 + r * 5.6} />
              ))}
            </g>

            {/* 6. Gravity Lab Micro Dots */}
            <g
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('stack');
              }}
              stroke={focusChapIdx === 4 ? strokeActive : strokeBase}
              fill={focusChapIdx === 4 ? strokeActive : strokeBase}
              className="cursor-pointer transition-colors"
            >
              <rect x="4" y="167" width="26" height="21" rx="1.5" fill="none" strokeWidth="1" />
              <circle cx="10" cy="179" r="1.25" stroke="none" />
              <circle cx="16" cy="182" r="1.35" stroke="none" />
              <circle cx="23" cy="178" r="1.25" stroke="none" />
              <circle cx="13" cy="174" r="1.15" stroke="none" />
              <circle cx="20" cy="173" r="1.15" stroke="none" />
            </g>

            {/* 7. Journey + Studio Pass + Footer */}
            <g
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('journey');
              }}
              stroke={focusChapIdx === 5 ? strokeActive : strokeBase}
              fill="none"
              strokeWidth={focusChapIdx === 5 ? '1.3' : '0.95'}
              className="cursor-pointer transition-colors"
            >
              <line x1="7" y1="194" x2="7" y2="213" />
              <rect x="14" y="195" width="14" height="17" rx="1" />
            </g>

            <g
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('contact');
              }}
              className="cursor-pointer"
            >
              <rect
                x="4"
                y="219"
                width="26"
                height="6"
                rx="1"
                fill={focusChapIdx === 6 ? strokeActive : strokeBase}
              />
            </g>
          </svg>

          {/* GPU-Translated Live Viewport Viewfinder Bracket */}
          <div
            id="minimap-viewport-bracket"
            ref={bracketRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-0 will-change-transform"
            style={{
              height: `${bracketHeight}px`,
              transform: 'translate3d(0, 0px, 0)',
              backgroundColor: isLight
                ? 'rgba(20, 19, 18, 0.08)'
                : 'rgba(244, 240, 232, 0.09)',
            }}
          >
            <span
              className="absolute top-0 left-0 h-1.5 w-1.5 border-l-[1.5px] border-t-[1.5px]"
              style={{ borderColor: accentColor }}
            />
            <span
              className="absolute top-0 right-0 h-1.5 w-1.5 border-r-[1.5px] border-t-[1.5px]"
              style={{ borderColor: accentColor }}
            />
            <span
              className="absolute bottom-0 left-0 h-1.5 w-1.5 border-l-[1.5px] border-b-[1.5px]"
              style={{ borderColor: accentColor }}
            />
            <span
              className="absolute bottom-0 right-0 h-1.5 w-1.5 border-r-[1.5px] border-b-[1.5px]"
              style={{ borderColor: accentColor }}
            />
          </div>
        </div>

        {/* Crisp Tabular Progress Percentage Below Minimap */}
        <span
          id="minimap-pct-readout"
          ref={pctRef}
          className="mt-2 text-[10px] font-medium tabular-nums tracking-[0.04em]"
          style={{ color: isLight ? '#141312' : '#F4F0E8' }}
        >
          00%
        </span>
      </div>
    </aside>
  );
}
