import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { PORTFOLIO_DATA, PortfolioProject, ProjectTheme } from './data/portfolio';
import { FloatingNavbar } from './components/FloatingNavbar';
import { ScrollCompass } from './components/ScrollCompass';
import { HeroCinemaStage } from './components/HeroCinemaStage';
import { KineticMarqueeRibbon } from './components/KineticMarqueeRibbon';
import { ManifestoInversion } from './components/ManifestoInversion';
import { ProjectsCinemaReel } from './components/ProjectsCinemaReel';
import { GravityStackLab } from './components/GravityStackLab';
import { JourneyStudioPass } from './components/JourneyStudioPass';
import { TheaterFooter } from './components/TheaterFooter';
import { CaseStudyModal } from './components/CaseStudyModal';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const TRACKED_IDS = ['hero-stage', 'thesis', 'work', 'archive', 'stack', 'journey'];

export function App() {
  const grainOverlayRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const velocityRef = useRef(0);

  // Zero-Re-Render Telemetry Subscribers (Navbar Ring, Minimap Bracket, Scroll-Reactive Archive)
  const scrollListenersRef = useRef<Set<(progress: number, velocity: number) => void>>(new Set());
  const progressRef = useRef(0);

  const [highlightedLibrary, setHighlightedLibrary] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [curtainTitle, setCurtainTitle] = useState<string | null>(null);
  const curtainPathRef = useRef<SVGPathElement>(null);
  const curtainOverlayRef = useRef<HTMLDivElement>(null);
  const curtainTlRef = useRef<gsap.core.Timeline | null>(null);

  const [isCompactNav, setIsCompactNav] = useState(false);
  const [activeSection, setActiveSection] = useState('hero-stage');
  const [topBarSection, setTopBarSection] = useState('hero-stage');
  const [activeBuildTheme, setActiveBuildTheme] = useState<ProjectTheme>(
    PORTFOLIO_DATA.projects[0].theme
  );
  const [introLocked, setIntroLocked] = useState(true);
  const [replayTrigger, setReplayTrigger] = useState(0);

  const prevCompactRef = useRef(false);
  const prevSectionRef = useRef('hero-stage');
  const prevTopRef = useRef('hero-stage');

  const subscribeScroll = useCallback(
    (cb: (progress: number, velocity: number) => void) => {
      scrollListenersRef.current.add(cb);
      cb(progressRef.current, velocityRef.current);
      return () => {
        scrollListenersRef.current.delete(cb);
      };
    },
    []
  );

  // Unified Single-Clock Architecture: GSAP Ticker Drives Lenis + Zero-Allocation Telemetry Broadcast
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    let settleTimer = 0;

    const updateNavAndBroadcast = (vel: number) => {
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, y / maxScroll));
      progressRef.current = p;

      scrollListenersRef.current.forEach((cb) => cb(p, vel));

      const compact = y > 60;
      if (compact !== prevCompactRef.current) {
        prevCompactRef.current = compact;
        setIsCompactNav(compact);
      }

      const probeY = window.innerHeight * 0.28;
      const topProbeY = 40;
      let current = 'hero-stage';
      let topCurrent = 'hero-stage';

      for (const id of TRACKED_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) current = id;
        if (rect.top <= topProbeY && rect.bottom >= topProbeY) topCurrent = id;
      }

      const marqueeEl = document.getElementById('kinetic-marquee');
      if (marqueeEl) {
        const mr = marqueeEl.getBoundingClientRect();
        if (mr.top <= topProbeY && mr.bottom >= topProbeY) topCurrent = 'hero-stage';
      }

      const contactEl = document.getElementById('contact');
      if (contactEl && contactEl.getBoundingClientRect().top <= topProbeY) {
        topCurrent = 'contact';
      }

      if (y > 200 && y + window.innerHeight >= document.documentElement.scrollHeight - 160) {
        current = 'contact';
      }

      if (current !== prevSectionRef.current) {
        prevSectionRef.current = current;
        setActiveSection(current);
      }
      if (topCurrent !== prevTopRef.current) {
        prevTopRef.current = topCurrent;
        setTopBarSection(topCurrent);
      }
    };

    lenis.on('scroll', (e: { velocity: number }) => {
      ScrollTrigger.update();
      const v = e.velocity || 0;
      velocityRef.current = v;
      updateNavAndBroadcast(v);
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        velocityRef.current = 0;
      }, 90);
    });

    const onNativeScroll = () => {
      updateNavAndBroadcast(velocityRef.current);
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });

    const tickerCb = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCb);
    gsap.ticker.lagSmoothing(0);

    const onResize = () => {
      ScrollTrigger.refresh();
      updateNavAndBroadcast(0);
    };
    window.addEventListener('resize', onResize);

    // One-time refresh after fonts & portraits finish settling
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
        updateNavAndBroadcast(0);
      });
    } else {
      updateNavAndBroadcast(0);
    }

    return () => {
      gsap.ticker.remove(tickerCb);
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('resize', onResize);
      window.clearTimeout(settleTimer);
      ScrollTrigger.getAll().forEach((t) => t.kill());
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Lock Lenis & Body Scroll While Preloader or Modal Is Open
  useEffect(() => {
    const lenis = lenisRef.current;
    const locked = introLocked || Boolean(selectedProject);
    if (lenis) {
      if (locked) lenis.stop();
      else lenis.start();
    }
    document.body.style.overflow = selectedProject ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [introLocked, selectedProject]);

  // Static Pre-Generated 128x128 Offscreen Film Grain Tile (Zero Per-Frame CPU Rasterization)
  useEffect(() => {
    const el = grainOverlayRef.current;
    if (!el) return;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const img = ctx.createImageData(128, 128);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 20;
    }
    ctx.putImageData(img, 0, 0);
    el.style.backgroundImage = `url(${c.toDataURL('image/png')})`;
  }, []);

  const navigateToSection = useCallback((targetId: string) => {
    if (targetId === 'contact') {
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (lenisRef.current) lenisRef.current.scrollTo(maxScroll, { duration: 1.05 });
      else window.scrollTo({ top: maxScroll, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(targetId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.05 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const scrubScrollToRatio = useCallback((ratio: number) => {
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const targetY = ratio * maxScroll;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { immediate: true });
    } else {
      window.scrollTo(0, targetY);
    }
  }, []);

  const scrollToAbsoluteY = useCallback((targetY: number, immediate = false) => {
    if (lenisRef.current) {
      if (immediate) lenisRef.current.scrollTo(targetY, { immediate: true });
      else lenisRef.current.scrollTo(targetY, { duration: 0.85 });
    } else {
      window.scrollTo({ top: targetY, behavior: immediate ? 'auto' : 'smooth' });
    }
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo(0, 0);
    if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true, force: true });
    setReplayTrigger((n) => n + 1);
  }, []);

  const handleBackToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, {
        duration: 1.4,
        easing: (t) => 1 - Math.pow(1 - t, 4),
        force: true,
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openProjectWithCurtain = useCallback((project: PortfolioProject) => {
    setCurtainTitle(project.title);
    setSelectedProject(project);
  }, []);

  useEffect(() => {
    if (!curtainTitle) return;
    const overlay = curtainOverlayRef.current;
    const pathEl = curtainPathRef.current;
    if (!overlay || !pathEl) return;

    curtainTlRef.current?.kill();
    const curveObj = { val: 0 };
    const updatePath = () => {
      const belly = 1000 + curveObj.val;
      pathEl.setAttribute('d', `M0 0 L1440 0 L1440 1000 Q720 ${belly.toFixed(1)} 0 1000 Z`);
    };
    updatePath();
    gsap.set(overlay, { y: 0, opacity: 1 });

    const tl = gsap.timeline({
      onComplete: () => {
        setCurtainTitle(null);
      },
    });
    curtainTlRef.current = tl;

    tl.to(curveObj, { val: 210, duration: 0.24, ease: 'power2.out', onUpdate: updatePath }, 0.16)
      .to(curveObj, { val: 0, duration: 0.24, ease: 'power2.inOut', onUpdate: updatePath }, 0.38)
      .to(
        overlay,
        {
          y: () => -window.innerHeight * 1.32,
          duration: 0.42,
          ease: 'power4.inOut',
        },
        0.16
      );

    return () => {
      tl.kill();
    };
  }, [curtainTitle]);

  const openNextProject = useCallback(() => {
    setSelectedProject((prev) => {
      if (!prev) return null;
      const idx = PORTFOLIO_DATA.projects.findIndex((p) => p.id === prev.id);
      return PORTFOLIO_DATA.projects[(idx + 1) % PORTFOLIO_DATA.projects.length];
    });
  }, []);

  let navPolarity: 'dark' | 'light' = 'dark';
  let navAccent = '#C83E2B';
  if (
    topBarSection === 'thesis' ||
    topBarSection === 'archive' ||
    topBarSection === 'stack' ||
    topBarSection === 'journey'
  ) {
    navPolarity = 'light';
    navAccent = '#C83E2B';
  } else if (topBarSection === 'work') {
    navPolarity = activeBuildTheme.polarity;
    navAccent = activeBuildTheme.accent;
  } else if (topBarSection === 'contact') {
    navPolarity = 'dark';
    navAccent = '#C83E2B';
  }

  let railPolarity: 'dark' | 'light' = 'dark';
  let railAccent = '#C83E2B';
  if (
    activeSection === 'thesis' ||
    activeSection === 'archive' ||
    activeSection === 'stack' ||
    activeSection === 'journey'
  ) {
    railPolarity = 'light';
    railAccent = '#C83E2B';
  } else if (activeSection === 'work') {
    railPolarity = activeBuildTheme.polarity;
    railAccent = activeBuildTheme.accent;
  } else if (activeSection === 'contact') {
    railPolarity = 'dark';
    railAccent = '#C83E2B';
  }

  return (
    <div className="relative min-h-screen bg-[#070708] text-[#F4F0E8] font-sans overflow-x-clip selection:bg-[#C83E2B] selection:text-[#F4F0E8]">
      {/* Static GPU-Layer Offscreen Noise Overlay (Zero Per-Frame CPU Rasterization) */}
      <div
        ref={grainOverlayRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[120] opacity-[0.032] will-change-transform [transform:translateZ(0)]"
        style={{ backgroundRepeat: 'repeat', backgroundSize: '128px 128px' }}
      />

      {/* Morphing Dynamic-Island Top Nav + Live Architectural Page Minimap */}
      <div
        className={`transition-opacity duration-500 ${
          introLocked ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <FloatingNavbar
          activeSection={activeSection}
          subscribeScroll={subscribeScroll}
          isCompact={isCompactNav}
          polarity={navPolarity}
          accentColor={navAccent}
          onNavigate={navigateToSection}
        />

        <ScrollCompass
          subscribeScroll={subscribeScroll}
          polarity={railPolarity}
          accentColor={railAccent}
          onNavigate={navigateToSection}
          onScrub={scrubScrollToRatio}
        />
      </div>

      {/* Main High-Craft Section Flow (Section Layout Containment) */}
      <div className="relative z-10 shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
        <HeroCinemaStage
          replayTrigger={replayTrigger}
          onIntroLockChange={setIntroLocked}
        />
        <KineticMarqueeRibbon velocityRef={velocityRef} />
        <ManifestoInversion />
        <ProjectsCinemaReel
          velocityRef={velocityRef}
          subscribeScroll={subscribeScroll}
          modalOpen={Boolean(selectedProject)}
          highlightedLibrary={highlightedLibrary}
          onClearLibraryFilter={() => setHighlightedLibrary(null)}
          onOpenProject={openProjectWithCurtain}
          onActiveThemeChange={setActiveBuildTheme}
          onScrollToY={scrollToAbsoluteY}
        />
        <GravityStackLab
          onSelectLibrary={setHighlightedLibrary}
          onOpenProject={openProjectWithCurtain}
        />
        <JourneyStudioPass />
      </div>

      <TheaterFooter onReplayIntro={handleReplayIntro} onBackToTop={handleBackToTop} />

      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onNext={openNextProject}
      />

      {/* Curved Obsidian Case-Study Open Transition Curtain (0.55s) */}
      {curtainTitle && (
        <div
          id="case-curtain-transition"
          ref={curtainOverlayRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[240] h-[130vh] select-none will-change-transform"
        >
          <svg
            viewBox="0 0 1440 1300"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <path
              ref={curtainPathRef}
              fill="#08080A"
              d="M0 0 L1440 0 L1440 1000 Q720 1000 0 1000 Z"
            />
          </svg>
          <div className="relative h-screen w-full flex items-center justify-center">
            <span className="inline-flex items-center gap-3 font-serif text-3xl sm:text-5xl text-[#F4F0E8]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#C83E2B]" />
              <span>{curtainTitle}</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
