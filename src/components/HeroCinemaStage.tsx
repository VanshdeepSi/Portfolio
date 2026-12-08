import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import * as THREE from 'three';
import { PORTFOLIO_DATA } from '../data/portfolio';

const HERO_NAME_CHARS = 'Vanshdeep'.split('');

const SILK_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const SILK_FRAGMENT = `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform vec2 uVelocity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(1.0, uResolution.y), 1.0);
    vec2 uv = (vUv - 0.5) * aspect;
    vec2 m = (uMouse - 0.5) * aspect;

    float speed = clamp(length(uVelocity) * 14.0, 0.0, 1.4);
    float dist = length(uv - m);
    float ripple = exp(-dist * 3.0) * (0.36 + speed * 0.25);

    float t = uTime * 0.16;
    vec2 swirl = uVelocity * 0.5;
    float q = fbm(uv * 2.15 + vec2(t, -t * 0.55) + m * 0.25 + swirl);
    float r = fbm(uv * 3.1 + vec2(q * 1.45 - t * 0.48, q * 1.15) + ripple);

    float fold = smoothstep(0.26, 0.86, r);
    float bronzeRidge = smoothstep(0.58, 0.94, r);
    float grain = (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.024;

    vec3 obsidian = vec3(0.028, 0.028, 0.035);
    vec3 graphite = vec3(0.086, 0.082, 0.080);
    vec3 bronze = vec3(0.27, 0.17, 0.11);
    vec3 warmIvory = vec3(0.38, 0.33, 0.28);

    vec3 col = mix(obsidian, graphite, fold);
    col = mix(col, bronze, pow(bronzeRidge, 1.8) * (0.5 + speed * 0.28));
    col += warmIvory * (ripple * 0.22);
    col += grain;

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface Props {
  replayTrigger: number;
  onIntroLockChange: (locked: boolean) => void;
}

export function HeroCinemaStage({ replayTrigger, onIntroLockChange }: Props) {
  const heroSectionRef = useRef<HTMLElement>(null);
  const heroSettleRef = useRef<HTMLDivElement>(null);
  const glCanvasRef = useRef<HTMLCanvasElement>(null);
  const layerBackRef = useRef<HTMLDivElement>(null);
  const layerTypeBackRef = useRef<HTMLDivElement>(null);
  const heroCharRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const charCenterXsRef = useRef<number[]>([]);
  const layerCutoutRef = useRef<HTMLDivElement>(null);
  const layerTypeFrontRef = useRef<HTMLDivElement>(null);

  // Portrait Studio Key-Light Spotlight Refs (Wide ~310px Radius Gaussian)
  const portraitZoneRef = useRef<HTMLDivElement>(null);
  const keyLightLayerRef = useRef<HTMLDivElement>(null);
  const mxQuickRef = useRef<((v: number) => void) | null>(null);
  const myQuickRef = useRef<((v: number) => void) | null>(null);
  const opQuickRef = useRef<((v: number) => void) | null>(null);

  // Software-Engineer Optical Precision Ring Cursor Refs (44px, micro-ticks, tiny coord whisper)
  const studioRingRef = useRef<HTMLDivElement>(null);
  const ringCoordsRef = useRef<HTMLSpanElement>(null);
  const ringXQuickRef = useRef<((v: number) => void) | null>(null);
  const ringYQuickRef = useRef<((v: number) => void) | null>(null);

  // Technical Silk-Curve Curtain Preloader Refs (~1.9s, zero buzzwords)
  const preloaderWrapRef = useRef<HTMLDivElement>(null);
  const curtainPathRef = useRef<SVGPathElement>(null);
  const monogramWrapRef = useRef<HTMLDivElement>(null);
  const monoVRef = useRef<SVGPathElement>(null);
  const monoSRef = useRef<SVGPathElement>(null);
  const monoBRef = useRef<SVGPathElement>(null);
  const bottomBarWrapRef = useRef<HTMLDivElement>(null);
  const bottomProgressFillRef = useRef<HTMLDivElement>(null);
  const bottomCounterRef = useRef<HTMLSpanElement>(null);
  const introTlRef = useRef<gsap.core.Timeline | null>(null);

  const [introActive, setIntroActive] = useState(true);
  const [isCoarseDevice, setIsCoarseDevice] = useState(false);
  const introDoneRef = useRef(false);
  const mobileTouchStateRef = useRef({ touching: false, lastTouchEnd: 0, wasCoarseShown: false });
  const layoutCacheRef = useRef({ scrollRatio: 0, zoneW: 260, zoneH: 260, isCoarse: false });

  const pointerRef = useRef({
    x: 0.5,
    y: 0.5,
    tx: 0.5,
    ty: 0.5,
    px: 0.5,
    py: 0.5,
    vx: 0,
    vy: 0,
    clientX: -9999,
  });
  const heroVisibleRef = useRef(true);

  // Setup GSAP quickTo Springs for Wide Studio Key-Light + Optical Ring Cursor
  useEffect(() => {
    const keyEl = keyLightLayerRef.current;
    const ringEl = studioRingRef.current;
    if (keyEl) {
      const mxObj = { v: 185 };
      const myObj = { v: 165 };
      mxQuickRef.current = gsap.quickTo(mxObj, 'v', {
        duration: 0.45,
        ease: 'power3.out',
        onUpdate: () => keyEl.style.setProperty('--mx', `${mxObj.v.toFixed(1)}px`),
      });
      myQuickRef.current = gsap.quickTo(myObj, 'v', {
        duration: 0.45,
        ease: 'power3.out',
        onUpdate: () => keyEl.style.setProperty('--my', `${myObj.v.toFixed(1)}px`),
      });
      opQuickRef.current = gsap.quickTo(keyEl, 'opacity', {
        duration: 0.38,
        ease: 'power2.out',
      });
    }
    if (ringEl) {
      ringXQuickRef.current = gsap.quickTo(ringEl, 'x', {
        duration: 0.22,
        ease: 'power3.out',
      });
      ringYQuickRef.current = gsap.quickTo(ringEl, 'y', {
        duration: 0.22,
        ease: 'power3.out',
      });
    }
  }, []);

  // TECHNICAL SILK-CURVE CURTAIN LIFT PRELOADER (~1.9s, Zero Hard Cut, Zero Buzzwords)
  useLayoutEffect(() => {
    const preWrap = preloaderWrapRef.current;
    const curtainPath = curtainPathRef.current;
    const monoWrap = monogramWrapRef.current;
    const pathV = monoVRef.current;
    const pathS = monoSRef.current;
    const pathB = monoBRef.current;
    const barWrap = bottomBarWrapRef.current;
    const barFill = bottomProgressFillRef.current;
    const counterEl = bottomCounterRef.current;
    const heroSettle = heroSettleRef.current;

    if (!preWrap || !curtainPath || !heroSettle) return;

    introDoneRef.current = false;
    setIntroActive(true);
    onIntroLockChange(true);

    const monoPaths = [pathV, pathS, pathB].filter((p): p is SVGPathElement => Boolean(p));
    monoPaths.forEach((p) => {
      const len = p.getTotalLength();
      gsap.set(p, {
        strokeDasharray: len,
        strokeDashoffset: len,
      });
    });

    const curveObj = { val: 0 };
    const counterObj = { val: 0 };

    const updateCurvePath = () => {
      // Base path fills 100% of 100lvh frame [0..1000]; during lift curves smoothly upward (1000->780->1000).
      const belly = 1000 - curveObj.val;
      curtainPath.setAttribute(
        'd',
        `M0 0 L1440 0 L1440 1000 Q720 ${belly.toFixed(1)} 0 1000 Z`
      );
    };
    updateCurvePath();

    // Frame 0 Instant Setup
    gsap.set(preWrap, { y: 0, display: 'block' });
    gsap.set(monoWrap, { y: 0, opacity: 1 });
    gsap.set(barWrap, { y: 0, opacity: 1 });
    gsap.set(barFill, { scaleX: 0, transformOrigin: 'left center' });
    gsap.set(heroSettle, { scale: 1.06, y: 36, transformOrigin: '50% 45%' });
    if (counterEl) counterEl.textContent = '00';

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(heroSettle, { clearProps: 'transform' });
        introDoneRef.current = true;
        setIntroActive(false);
        onIntroLockChange(false);
      },
    });
    introTlRef.current = tl;

    // Phase 1 (0.0s -> 1.02s): Stroke-drawn VSB geometric vector monogram + 1px bottom hairline progress
    tl.to(
      monoPaths,
      {
        strokeDashoffset: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.inOut',
      },
      0
    )
      .to(
        barFill,
        {
          scaleX: 1,
          duration: 1.0,
          ease: 'power3.inOut',
        },
        0
      )
      .to(
        counterObj,
        {
          val: 100,
          duration: 1.0,
          ease: 'power3.inOut',
          onUpdate: () => {
            if (counterEl) {
              counterEl.textContent = Math.round(counterObj.val).toString().padStart(2, '0');
            }
          },
        },
        0
      )
      // Phase 2 (1.02s -> 1.92s): Elastic Silk-Curve Curtain Lifts Upward Directly Off Live Hero
      .to(
        [monoWrap, barWrap],
        {
          y: -24,
          opacity: 0,
          duration: 0.34,
          ease: 'power2.in',
        },
        0.96
      )
      .to(
        curveObj,
        {
          val: 220,
          duration: 0.44,
          ease: 'power2.out',
          onUpdate: updateCurvePath,
        },
        1.04
      )
      .to(
        curveObj,
        {
          val: 0,
          duration: 0.48,
          ease: 'power3.inOut',
          onUpdate: updateCurvePath,
        },
        1.48
      )
      .to(
        preWrap,
        {
          y: () => -Math.max(window.innerHeight, preWrap.offsetHeight || window.innerHeight) * 1.12,
          duration: 0.92,
          ease: 'power4.inOut',
        },
        1.04
      )
      .to(
        heroSettle,
        {
          scale: 1,
          y: 0,
          duration: 0.94,
          ease: 'expo.out',
        },
        1.08
      );

    return () => {
      tl.kill();
      gsap.set(heroSettle, { clearProps: 'transform' });
      onIntroLockChange(false);
    };
  }, [replayTrigger, onIntroLockChange]);

  const completeIntroSilently = () => {
    if (!introActive) return;
    introTlRef.current?.progress(1);
    if (heroSettleRef.current) gsap.set(heroSettleRef.current, { clearProps: 'transform' });
    introDoneRef.current = true;
    setIntroActive(false);
    onIntroLockChange(false);
  };

  useEffect(() => {
    if (!introActive) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        completeIntroSilently();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [introActive]);

  // WebGL Obsidian Bronze Silk Shader + Subtle Per-Letter Float
  useEffect(() => {
    const canvas = glCanvasRef.current;
    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.OrthographicCamera | null = null;
    let geo: THREE.PlaneGeometry | null = null;
    let mat: THREE.ShaderMaterial | null = null;

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (canvas) canvas.style.display = 'none';
      renderer = null;
    };

    if (canvas) {
      canvas.addEventListener('webglcontextlost', onContextLost);
      try {
        const probeCanvas = document.createElement('canvas');
        const hasWebGL = Boolean(
          probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl')
        );
        if (!hasWebGL) {
          canvas.style.display = 'none';
        } else {
          renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: false,
            depth: false,
            stencil: false,
            antialias: false,
            powerPreference: 'high-performance',
          });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
          renderer.setSize(window.innerWidth, window.innerHeight);

          scene = new THREE.Scene();
          camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
          geo = new THREE.PlaneGeometry(2, 2);
          mat = new THREE.ShaderMaterial({
            vertexShader: SILK_VERTEX,
            fragmentShader: SILK_FRAGMENT,
            uniforms: {
              uTime: { value: 0 },
              uMouse: { value: new THREE.Vector2(0.5, 0.5) },
              uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
              uVelocity: { value: new THREE.Vector2(0, 0) },
            },
          });
          scene.add(new THREE.Mesh(geo, mat));
        }
      } catch {
        canvas.style.display = 'none';
        renderer = null;
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.tx = e.clientX / Math.max(1, window.innerWidth);
      pointerRef.current.ty = 1 - e.clientY / Math.max(1, window.innerHeight);
      pointerRef.current.clientX = e.clientX;
    };

    const updateLayoutCache = () => {
      layoutCacheRef.current.isCoarse =
        window.matchMedia('(pointer: coarse)').matches ||
        ('ontouchstart' in window && window.innerWidth < 1024);
      setIsCoarseDevice(layoutCacheRef.current.isCoarse);
      if (portraitZoneRef.current) {
        layoutCacheRef.current.zoneW = portraitZoneRef.current.clientWidth || 260;
        layoutCacheRef.current.zoneH = portraitZoneRef.current.clientHeight || 260;
      }
      layoutCacheRef.current.scrollRatio = Math.min(
        1.25,
        Math.max(0, window.scrollY / Math.max(1, window.innerHeight))
      );
      charCenterXsRef.current = heroCharRefs.current.map((ch) => {
        if (!ch) return -9999;
        const r = ch.getBoundingClientRect();
        return r.left + r.width / 2;
      });
    };
    updateLayoutCache();
    document.fonts?.ready?.then(updateLayoutCache);

    const onScrollPassive = () => {
      layoutCacheRef.current.scrollRatio = Math.min(
        1.25,
        Math.max(0, window.scrollY / Math.max(1, window.innerHeight))
      );
      charCenterXsRef.current = heroCharRefs.current.map((ch) => {
        if (!ch) return -9999;
        const r = ch.getBoundingClientRect();
        return r.left + r.width / 2;
      });
    };

    const onResize = () => {
      if (renderer && mat) {
        renderer.setSize(window.innerWidth, window.innerHeight);
        mat.uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
      }
      updateLayoutCache();
    document.fonts?.ready?.then(updateLayoutCache);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScrollPassive, { passive: true });
    window.addEventListener('resize', onResize);

    let io: IntersectionObserver | null = null;
    if (heroSectionRef.current && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          heroVisibleRef.current = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.01 }
      );
      io.observe(heroSectionRef.current);
    }

    let rafId = 0;
    const tick = (t: number) => {
      rafId = requestAnimationFrame(tick);
      if (!heroVisibleRef.current) return;

      const w = window as unknown as { __perfTicks?: { heroGl: number; matter: number } };
      if (!w.__perfTicks) w.__perfTicks = { heroGl: 0, matter: 0 };
      w.__perfTicks.heroGl += 1;

      const p = pointerRef.current;
      p.px = p.x;
      p.py = p.y;
      p.x += (p.tx - p.x) * 0.08;
      p.y += (p.ty - p.y) * 0.08;
      p.vx = (p.x - p.px) * 1.4;
      p.vy = (p.y - p.py) * 1.4;

      if (mat && renderer && scene && camera) {
        mat.uniforms.uTime.value = t * 0.001;
        mat.uniforms.uMouse.value.set(p.x, p.y);
        mat.uniforms.uVelocity.value.set(p.vx, p.vy);
        renderer.render(scene, camera);
      }

      const nx = (p.x - 0.5) * 2;
      const ny = (p.y - 0.5) * 2;

      // Zero-reflow cached scroll-linked 3-layer depth offset
      const { scrollRatio, zoneW, zoneH, isCoarse } = layoutCacheRef.current;
      const backScrollY = scrollRatio * 42;
      const portraitScrollY = scrollRatio * 14;
      const frontScrollY = scrollRatio * -26;

      if (layerBackRef.current) {
        layerBackRef.current.style.transform = `translate3d(${(nx * -8).toFixed(1)}px, ${(ny * 8).toFixed(1)}px, 0)`;
      }
      if (layerTypeBackRef.current) {
        layerTypeBackRef.current.style.transform = `translate3d(${(nx * -12).toFixed(1)}px, ${(ny * 7 + backScrollY).toFixed(1)}px, 0)`;
      }
      if (layerCutoutRef.current) {
        layerCutoutRef.current.style.transform = `perspective(1200px) rotateY(${(nx * 5).toFixed(2)}deg) rotateX(${(ny * -5).toFixed(2)}deg) translate3d(${(nx * 8).toFixed(1)}px, ${(ny * -8 + portraitScrollY).toFixed(1)}px, 0)`;
      }
      if (layerTypeFrontRef.current) {
        layerTypeFrontRef.current.style.transform = `translate3d(${(nx * 16).toFixed(1)}px, ${(ny * -9 + frontScrollY).toFixed(1)}px, 0)`;
      }

      // Coarse/touch mobile: autonomous gentle figure-eight studio key-light sweep after intro completes
      const mt = mobileTouchStateRef.current;
      if (isCoarse && introDoneRef.current && !mt.touching && t - mt.lastTouchEnd > 2400) {
        const driftX = zoneW * (0.5 + 0.19 * Math.sin(t * 0.00075));
        const driftY = zoneH * (0.42 + 0.11 * Math.sin(t * 0.0015));
        mxQuickRef.current?.(driftX);
        myQuickRef.current?.(driftY);
        if (!mt.wasCoarseShown) {
          mt.wasCoarseShown = true;
          opQuickRef.current?.(0.95);
        } else {
          opQuickRef.current?.(0.95);
        }
      }

      if (introDoneRef.current && p.clientX > -1000) {
        const centers = charCenterXsRef.current;
        for (let i = 0; i < HERO_NAME_CHARS.length; i++) {
          const ch = heroCharRefs.current[i];
          const cx = centers[i];
          if (!ch || cx === undefined || cx < -5000) continue;
          const dist = Math.abs(p.clientX - cx);
          const prox = Math.max(0, 1 - dist / 260);
          const lift = -Math.sin(prox * Math.PI * 0.5) * 6;
          ch.style.transform = `translate3d(0, ${lift.toFixed(2)}px, 0)`;
        }
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io?.disconnect();
      canvas?.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScrollPassive);
      window.removeEventListener('resize', onResize);
      geo?.dispose();
      mat?.dispose();
      renderer?.dispose();
    };
  }, []);

  const handlePortraitPointer = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const localX = e.clientX - r.left;
    const localY = e.clientY - r.top;

    mxQuickRef.current?.(localX);
    myQuickRef.current?.(localY);
    opQuickRef.current?.(1);

    if (studioRingRef.current && !introActive) {
      studioRingRef.current.style.opacity = '1';
    }
    ringXQuickRef.current?.(e.clientX - 22);
    ringYQuickRef.current?.(e.clientY - 22);

    if (ringCoordsRef.current) {
      const rx = Math.round(localX).toString().padStart(3, '0');
      const ry = Math.round(localY).toString().padStart(3, '0');
      ringCoordsRef.current.textContent = `${rx} · ${ry}`;
    }
  };

  const handlePortraitTouch = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    const r = e.currentTarget.getBoundingClientRect();
    const localX = touch.clientX - r.left;
    const localY = touch.clientY - r.top;

    mobileTouchStateRef.current.touching = true;
    pointerRef.current.tx = touch.clientX / Math.max(1, window.innerWidth);
    pointerRef.current.ty = 1 - touch.clientY / Math.max(1, window.innerHeight);

    mxQuickRef.current?.(localX);
    myQuickRef.current?.(localY);
    opQuickRef.current?.(1);
  };

  return (
    <section
      id="hero-stage"
      ref={heroSectionRef}
      onClick={introActive ? completeIntroSilently : undefined}
      onMouseLeave={() => {
        if (studioRingRef.current) studioRingRef.current.style.opacity = '0';
        const isCoarseMobile =
          window.matchMedia('(pointer: coarse)').matches ||
          ('ontouchstart' in window && window.innerWidth < 1024);
        if (!isCoarseMobile) opQuickRef.current?.(0);
      }}
      className={`section-contain relative min-h-screen w-full overflow-hidden bg-[#08080A] text-[#F4F0E8] ${
        introActive ? 'cursor-pointer' : ''
      }`}
    >
      {/* Subtle 4px Engineering Registration Ticks at Outer Viewport Corners (Hero Frame) */}
      <span aria-hidden="true" className="pointer-events-none absolute top-20 left-5 h-2 w-2 border-l border-t border-[#F4F0E8]/15 hidden md:block z-10" />
      <span aria-hidden="true" className="pointer-events-none absolute top-20 right-5 h-2 w-2 border-r border-t border-[#F4F0E8]/15 hidden md:block z-10" />

      {/* Live Hero Settle Wrapper (Settles smoothly scale 1.06->1.0 under Rising Silk Curve) */}
      <div
        ref={heroSettleRef}
        className="relative min-h-screen w-full flex flex-col justify-between pt-20 sm:pt-24 will-change-transform"
      >
        {/* Layer 0: WebGL Obsidian Silk Shader + Overhead Studio Rim Light */}
        <canvas
          ref={glCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        />
        <div
          ref={layerBackRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] will-change-transform"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(244,240,232,0.18) 0%, rgba(200,62,43,0.07) 32%, transparent 64%)',
          }}
        />

        {/* 4-Layer Studio Depth Stage (Clearing Right-Edge Architectural Minimap) */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 md:px-14 lg:pr-20 my-auto flex flex-col items-center justify-center py-4">
          <div className="relative w-full flex flex-col items-center justify-center">
            {/* Layer 1: Living Editorial Display Heading */}
            <div
              ref={layerTypeBackRef}
              className="pointer-events-none relative z-10 w-full max-w-full text-center select-none will-change-transform -mb-10 sm:-mb-24 md:-mb-28"
            >
              <h1
                id="hero-vanshdeep-heading"
                aria-label="Vanshdeep"
                className="inline-block max-w-full font-display font-bold text-[clamp(3.1rem,10.8vw,10.2rem)] leading-[0.94] tracking-[-0.04em] text-[#F4F0E8]"
              >
                {HERO_NAME_CHARS.map((ch, idx) => (
                  <span
                    key={idx}
                    ref={(el) => {
                      heroCharRefs.current[idx] = el;
                    }}
                    className="inline-block will-change-transform"
                  >
                    {ch}
                  </span>
                ))}
              </h1>
            </div>

            {/* Layer 2: Seamless Edge-Melted Portrait + Wide Studio Key-Light Spotlight (~310px Radius) */}
            <div
              ref={layerCutoutRef}
              className="relative z-20 w-[250px] sm:w-[335px] md:w-[385px] will-change-transform"
            >
              <div
                id="hero-portrait-hover-zone"
                ref={portraitZoneRef}
                onMouseEnter={handlePortraitPointer}
                onMouseMove={handlePortraitPointer}
                onMouseLeave={() => {
                  if (studioRingRef.current) studioRingRef.current.style.opacity = '0';
                  const isCoarseMobile =
                    window.matchMedia('(pointer: coarse)').matches ||
                    ('ontouchstart' in window && window.innerWidth < 1024);
                  if (!isCoarseMobile) opQuickRef.current?.(0);
                }}
                onTouchStart={handlePortraitTouch}
                onTouchMove={handlePortraitTouch}
                onTouchEnd={() => {
                  mobileTouchStateRef.current.touching = false;
                  mobileTouchStateRef.current.lastTouchEnd = performance.now();
                }}
                className="relative aspect-square w-full md:cursor-none"
                style={{
                  touchAction: 'pan-y',
                  maskImage:
                    'radial-gradient(ellipse 68% 82% at 50% 42%, black 52%, transparent 98%)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse 68% 82% at 50% 42%, black 52%, transparent 98%)',
                }}
              >
                {/* Monochrome Silver-Gelatin Base Layer (Zero drop-shadow box) */}
                <img
                  src={PORTFOLIO_DATA.profile.portrait}
                  alt={PORTFOLIO_DATA.profile.name}
                  className="h-full w-full object-contain grayscale contrast-[1.08] select-none pointer-events-none"
                />

                {/* Studio Key-Light Full-Color Reveal (195px desktop tight optics / 240px soft mobile sweep) */}
                <div
                  id="hero-keylight-layer"
                  ref={keyLightLayerRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0"
                  style={{
                    maskImage: `radial-gradient(circle ${isCoarseDevice ? '240px' : '195px'} at var(--mx, 50%) var(--my, 44%), rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 38%, rgba(0,0,0,0.44) 68%, rgba(0,0,0,0) 100%)`,
                    WebkitMaskImage: `radial-gradient(circle ${isCoarseDevice ? '240px' : '195px'} at var(--mx, 50%) var(--my, 44%), rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 38%, rgba(0,0,0,0.44) 68%, rgba(0,0,0,0) 100%)`,
                  }}
                >
                  <img
                    src={PORTFOLIO_DATA.profile.portrait}
                    alt=""
                    className="h-full w-full object-contain brightness-[1.06] contrast-[1.04] select-none pointer-events-none"
                  />
                </div>
              </div>
            </div>

            {/* Layer 3: Singh Bagga Signature (Unclipped Descender Padding & Line-Height) */}
            <div
              ref={layerTypeFrontRef}
              className="pointer-events-none relative z-30 -mt-10 sm:-mt-16 md:-mt-20 text-center select-none will-change-transform pb-3 overflow-visible"
            >
              <p
                id="hero-bagga-heading"
                className="font-serif italic font-normal text-[clamp(2.65rem,7.8vw,7.8rem)] leading-[1.25] pb-[0.22em] -mb-[0.22em] tracking-[-0.02em] text-[#F4F0E8] overflow-visible"
                style={{
                  textShadow: '0 8px 30px rgba(8, 8, 10, 0.92)',
                }}
              >
                Singh Bagga
              </p>
            </div>
          </div>
        </div>

        {/* Hero Bottom Bar */}
        <footer className="relative z-30 mx-auto w-full max-w-[1440px] px-6 md:px-14 lg:pr-20 pb-8 sm:pb-10 flex flex-wrap items-end justify-between gap-6">
          <p className="max-w-lg text-[15px] leading-relaxed text-[#F4F0E8]/80">
            {PORTFOLIO_DATA.profile.heroIntro}
          </p>

          {/* Magnetic Orbital Scroll Badge */}
          <a
            href="#kinetic-marquee"
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
              const dy = (e.clientY - (r.top + r.height / 2)) * 0.25;
              e.currentTarget.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translate3d(0px, 0px, 0)';
            }}
            aria-label="Scroll to explore selected works"
            className="relative flex h-24 w-24 items-center justify-center rounded-full text-[#F4F0E8]/90 hover:text-[#C83E2B] transition-transform duration-200 ease-out"
          >
            <svg viewBox="0 0 100 100" className="animate-spin-slow h-full w-full">
              <defs>
                <path
                  id="orbital-text-circle"
                  d="M 50, 50 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
                />
              </defs>
              <text fill="currentColor" fontSize="6.6" fontWeight="500" letterSpacing="1.35">
                <textPath href="#orbital-text-circle" textLength="226" lengthAdjust="spacing">
                  {'SCROLL TO EXPLORE  •  SELECTED WORKS  •  '}
                </textPath>
              </text>
            </svg>
            <span className="absolute flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#121215]/80 text-sm">
              ↓
            </span>
          </a>
        </footer>
      </div>

      {/* Software-Engineer Optical Precision Ring Cursor (44px, micro-ticks, zero '+' over face) */}
      <div
        id="hero-studio-ring"
        ref={studioRingRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[115] hidden md:block h-[44px] w-[44px] rounded-full border border-[#F4F0E8]/[0.28] opacity-0 transition-opacity duration-200 will-change-transform"
      >
        <span className="absolute top-1/2 -left-[4px] -translate-y-1/2 h-[1px] w-[3px] bg-[#F4F0E8]/60" />
        <span className="absolute top-1/2 -right-[4px] -translate-y-1/2 h-[1px] w-[3px] bg-[#F4F0E8]/60" />
        <span
          ref={ringCoordsRef}
          className="absolute -bottom-3.5 left-full ml-1.5 whitespace-nowrap text-[9px] tabular-nums tracking-[0.04em] text-[#F4F0E8]/45"
        >
          000 · 000
        </span>
      </div>

      {/* ========================================================================
          PRELOADER: TECHNICAL SILK-CURVE CURTAIN LIFT (~1.9s, Zero Buzzwords)
      ======================================================================== */}
      {introActive && (
        <div
          id="silk-curve-preloader"
          ref={preloaderWrapRef}
          aria-hidden="true"
          className="fixed inset-0 h-[100lvh] min-h-[100dvh] w-full z-[9999] overflow-hidden pointer-events-none select-none will-change-transform"
        >
          {/* Full-Width Elastic SVG Obsidian Silk Curtain */}
          <svg
            viewBox="0 0 1440 1000"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full pointer-events-none"
          >
            <path
              ref={curtainPathRef}
              fill="#08080A"
              d="M0 0 L1440 0 L1440 1000 Q720 1000 0 1000 Z"
            />
          </svg>

          {/* Viewport-Bound Overlay Grid, Registration Ticks, Monogram & 1px Telemetry */}
          <div className="relative h-full w-full overflow-hidden">
            {/* Ultra-faint Architectural Dot Grid */}
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(244,240,232,0.85) 1px, transparent 1px)',
                backgroundSize: '28px 28px',
                maskImage: 'radial-gradient(circle at 50% 50%, black 22%, transparent 76%)',
                WebkitMaskImage:
                  'radial-gradient(circle at 50% 50%, black 22%, transparent 76%)',
              }}
            />

            {/* Minimal 4px Corner Registration Hairlines at Outer Edges */}
            <span className="absolute top-6 left-6 h-1.5 w-1.5 border-l border-t border-[#F4F0E8]/35" />
            <span className="absolute top-6 right-6 h-1.5 w-1.5 border-r border-t border-[#F4F0E8]/35" />
            <span className="absolute bottom-6 left-6 h-1.5 w-1.5 border-l border-b border-[#F4F0E8]/35" />
            <span className="absolute bottom-6 right-6 h-1.5 w-1.5 border-r border-b border-[#F4F0E8]/35" />

            {/* Center Stage: Razor-Sharp Geometric VSB Hairline Vector Monogram */}
            <div
              ref={monogramWrapRef}
              className="absolute inset-0 flex items-center justify-center will-change-transform"
            >
              <svg
                id="preloader-vsb-monogram"
                viewBox="0 0 180 64"
                className="w-[152px] sm:w-[176px] h-auto overflow-visible"
              >
                {/* V */}
                <path
                  ref={monoVRef}
                  d="M16 14 L34 50 L52 14"
                  fill="none"
                  stroke="#F4F0E8"
                  strokeWidth="1.6"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                />
                {/* S */}
                <path
                  ref={monoSRef}
                  d="M106 18 C100 13, 82 13, 78 21 C74 29, 86 31, 93 33 C101 35, 110 38, 107 46 C103 53, 83 53, 76 47"
                  fill="none"
                  stroke="#F4F0E8"
                  strokeWidth="1.6"
                  strokeLinecap="square"
                />
                {/* B */}
                <path
                  ref={monoBRef}
                  d="M128 14 L128 50 M128 14 L147 14 C156 14, 159 22, 154 27 C151 30, 145 31, 128 31 M128 31 L149 31 C159 31, 162 41, 156 46 C153 49, 146 50, 128 50"
                  fill="none"
                  stroke="#F4F0E8"
                  strokeWidth="1.6"
                  strokeLinecap="square"
                />
              </svg>
            </div>

            {/* Bottom Edge: 1px Progress Hairline + Tabular Counter + Muted #C83E2B Dot */}
            <div
              ref={bottomBarWrapRef}
              className="absolute inset-x-6 sm:inset-x-10 bottom-7 flex items-center gap-4"
            >
              <div className="relative h-[1px] flex-1 bg-[#F4F0E8]/15 overflow-hidden">
                <div
                  ref={bottomProgressFillRef}
                  className="h-full w-full bg-[#F4F0E8]/85 will-change-transform"
                />
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <span
                  ref={bottomCounterRef}
                  className="text-[11px] font-medium tabular-nums tracking-[0.06em] text-[#F4F0E8]/80"
                >
                  00
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#C83E2B]" />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
