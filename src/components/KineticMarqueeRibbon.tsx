import { useEffect, useRef } from 'react';

const TRACK_ONE_ITEMS = [
  'Full-Stack Engineering',
  'Creative WebGL & Motion',
  'Applied Machine Learning',
  'Interactive Systems',
] as const;

const TRACK_TWO_ITEMS = [
  'React Three Fiber & Shaders',
  'Edge Cloud & Type-Safe APIs',
  'Grad-CAM Computer Vision',
  'Predictive ML Pipelines',
] as const;

function StarGlyph({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
    >
      <path d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7Z" />
    </svg>
  );
}

export function KineticMarqueeRibbon({
  velocityRef,
}: {
  velocityRef: React.MutableRefObject<number>;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const track1Ref = useRef<HTMLDivElement>(null);
  const track2Ref = useRef<HTMLDivElement>(null);
  const starsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const hoveredTrackRef = useRef<0 | 1 | 2>(0);
  const visibleRef = useRef(true);

  useEffect(() => {
    let x1 = 0;
    let x2 = -25;
    let dir = -1;
    let smoothVel = 0;
    let angle = 0;
    let rafId = 0;

    let io: IntersectionObserver | null = null;
    if (sectionRef.current && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          visibleRef.current = entries[0]?.isIntersecting ?? true;
        },
        { rootMargin: '120px 0px', threshold: 0.01 }
      );
      io.observe(sectionRef.current);
    }

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!visibleRef.current) return;

      const rawVel = velocityRef.current || 0;
      smoothVel += (rawVel - smoothVel) * 0.14;

      if (Math.abs(smoothVel) > 0.25) {
        dir = smoothVel > 0 ? -1 : 1;
      }

      const speedBoost = Math.min(0.42, Math.abs(smoothVel) * 0.015);
      const t1Mult = hoveredTrackRef.current === 1 ? 0.25 : 1;
      const t2Mult = hoveredTrackRef.current === 2 ? 0.25 : 1;

      x1 += dir * (0.042 + speedBoost) * t1Mult;
      x2 -= dir * (0.036 + speedBoost) * t2Mult;

      if (x1 <= -50) x1 += 50;
      if (x1 > 0) x1 -= 50;
      if (x2 <= -50) x2 += 50;
      if (x2 > 0) x2 -= 50;

      const skew = Math.abs(smoothVel) > 0.08 ? Math.max(-5, Math.min(5, smoothVel * -0.22)) : 0;
      angle = (angle + 0.5 + speedBoost * 8) % 360;

      if (track1Ref.current) {
        track1Ref.current.style.transform = `translate3d(${x1.toFixed(3)}%, 0, 0) skewX(${skew.toFixed(2)}deg)`;
      }
      if (track2Ref.current) {
        track2Ref.current.style.transform = `translate3d(${x2.toFixed(3)}%, 0, 0) skewX(${(-skew * 0.85).toFixed(2)}deg)`;
      }

      starsRef.current.forEach((star) => {
        if (star) star.style.transform = `rotate(${angle.toFixed(1)}deg)`;
      });
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      io?.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [velocityRef]);

  return (
    <section
      id="kinetic-marquee"
      ref={sectionRef}
      aria-label="Capabilities Marquee Ribbon"
      className="section-contain relative z-20 overflow-hidden select-none border-t border-white/10"
    >
      {/* Track 1 — Deep Obsidian (#0D0D0E) + Rotating Geometry + Capsule Micro-Tags */}
      <div
        onMouseEnter={() => {
          hoveredTrackRef.current = 1;
        }}
        onMouseLeave={() => {
          hoveredTrackRef.current = 0;
        }}
        className="bg-[#0D0D0E] text-[#F4F0E8] py-4 sm:py-5 border-b border-white/10 overflow-hidden"
      >
        <div ref={track1Ref} className="flex w-max whitespace-nowrap will-change-transform">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-7 sm:gap-9 pr-7 sm:pr-9">
              {TRACK_ONE_ITEMS.map((item, idx) => (
                <div key={`${dup}-${item}`} className="flex items-center gap-7 sm:gap-9">
                  <span className="font-display font-bold text-2xl sm:text-4xl tracking-[-0.03em] hover:text-[#C83E2B] transition-colors cursor-default">
                    {item}
                  </span>
                  <span
                    ref={(el) => {
                      starsRef.current[dup * 4 + idx] = el;
                    }}
                    className="inline-flex text-[#C83E2B] will-change-transform"
                  >
                    <StarGlyph className="w-4 h-4 sm:w-5 sm:h-5" />
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Track 2 — Counter-Scrolling Warm Alabaster (#EDE8DF) + Italic Instrument Serif */}
      <div
        onMouseEnter={() => {
          hoveredTrackRef.current = 2;
        }}
        onMouseLeave={() => {
          hoveredTrackRef.current = 0;
        }}
        className="bg-[#EDE8DF] text-[#141312] py-4 sm:py-5 border-b border-black/10 overflow-hidden"
      >
        <div ref={track2Ref} className="flex w-max whitespace-nowrap will-change-transform">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 sm:gap-10 pr-8 sm:pr-10">
              {TRACK_TWO_ITEMS.map((item) => (
                <div key={`${dup}-${item}`} className="flex items-center gap-8 sm:gap-10">
                  <span className="font-serif italic text-3xl sm:text-5xl tracking-[-0.02em] text-[#141312]/85 hover:text-[#C83E2B] transition-colors cursor-default">
                    {item}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C83E2B]" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
