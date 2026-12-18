import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import * as THREE from 'three';
import { PORTFOLIO_DATA } from '../data/portfolio';

const HERO_NAME_CHARS = 'Vanshdeep'.split('');
const TRAIL_COUNT = 8;

// Pre-computed architectural obsidian silk-contour curves (static SVG, zero Canvas2D per-frame cost)
const BACKDROP_CONTOUR_PATHS = Array.from({ length: 16 }, (_, i) => {
  const yBase = 80 + i * 54;
  const amp = 18 + (i % 3) * 9;
  const d = `M 0 ${yBase} C 360 ${yBase - amp}, 720 ${yBase + amp}, 1080 ${yBase - amp * 0.6} S 1350 ${yBase + amp * 0.5}, 1440 ${yBase}`;
  return { d, accent: i === 5 || i === 11 };
});

const PORTRAIT_VERT_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Zero-Upload GLSL Metaball 2.5D Depth-Turn Shader (V1 Silver-Gelatin <-> Vivid Color + 3D Depth Contours)
const PORTRAIT_FRAG_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uTexPhoto;
  uniform sampler2D uTexDepth;

  uniform vec2 uTrail[8];
  uniform float uTrailPower[8];
  uniform float uAspect;

  uniform float uMobileMode;
  uniform float uSweepProgress;
  uniform vec2 uTouchPos;
  uniform float uTouchPower;
  uniform float uScrollReveal;

  uniform vec2 uPointer;
  uniform float uStrength;
  uniform float uTime;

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

  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  void main() {
    float d0 = texture2D(uTexDepth, clamp(vUv, 0.002, 0.998)).r;
    vec2 offset = uPointer * (d0 - 0.34) * uStrength;
    vec2 dispUv = clamp(vUv - offset, 0.002, 0.998);
    float d1 = texture2D(uTexDepth, dispUv).r;
    float depth = mix(d0, d1, 0.5);
    vec2 finalUv = clamp(vUv - uPointer * (depth - 0.34) * uStrength, 0.002, 0.998);

    vec4 photo = texture2D(uTexPhoto, finalUv);
    if (photo.a < 0.025) {
      discard;
    }

    // Bottom & side alpha melt into #08080A while keeping turban crest 100% solid opaque
    float bottomMelt = smoothstep(0.02, 0.22, vUv.y);
    float sideDist = abs(vUv.x - 0.5);
    float sideMelt = 1.0 - smoothstep(0.39, 0.50, sideDist);
    float cleanAlpha = smoothstep(0.05, 0.92, photo.a) * bottomMelt * sideMelt;
    if (cleanAlpha < 0.01) {
      discard;
    }

    // Reveal Mask: Mobile uses zero-loop single-pass diagonal darkroom ribbon + finger lens + scroll sheen;
    // Desktop preserves cursor-driven 8-node analytical GLSL metaballs untouched.
    float reveal = 0.0;
    float rimIntensity = 0.0;

    if (uMobileMode > 0.5) {
      float diagCoord = (finalUv.x + (1.0 - finalUv.y)) * 0.5;
      float sweepDist = abs(diagCoord - uSweepProgress);
      float sweepBand = 1.0 - smoothstep(0.112, 0.142, sweepDist);
      float sweepRim = smoothstep(0.105, 0.128, sweepDist) * (1.0 - smoothstep(0.128, 0.152, sweepDist));

      float touchBand = 0.0;
      float touchRim = 0.0;
      if (uTouchPower > 0.004) {
        vec2 tDelta = (finalUv - uTouchPos) * vec2(uAspect, 1.0);
        float tDist = length(tDelta);
        float tRad = 0.135 * clamp(uTouchPower, 0.0, 1.0);
        touchBand = (1.0 - smoothstep(max(0.001, tRad - 0.012), tRad + 0.006, tDist)) * clamp(uTouchPower, 0.0, 1.0);
        touchRim = smoothstep(max(0.0, tRad - 0.016), tRad, tDist) * (1.0 - smoothstep(tRad, tRad + 0.016, tDist)) * clamp(uTouchPower, 0.0, 1.0);
      }

      float scrollSheen = clamp(uScrollReveal * mix(0.76, 1.0, 1.0 - finalUv.y), 0.0, 0.85);
      reveal = max(max(sweepBand, touchBand), scrollSheen);
      rimIntensity = max(sweepRim, touchRim);
    } else {
      float minD = 99.0;
      for (int i = 0; i < 8; i++) {
        float pw = clamp(uTrailPower[i], 0.0, 1.0);
        if (pw > 0.01) {
          vec2 delta = (finalUv - uTrail[i]) * vec2(uAspect, 1.0);
          float radius = mix(0.006, 0.098, pw);
          float d = length(delta) - radius;
          minD = smin(minD, d, 0.042);
        }
      }

      float shear = (noise(finalUv * 18.0 + vec2(uTime * 0.55, -uTime * 0.38)) - 0.5) * 0.012;
      float field = -minD + shear * step(minD, 0.025);
      reveal = smoothstep(-0.008, 0.008, field);
      rimIntensity = smoothstep(-0.014, 0.0, field) * (1.0 - smoothstep(0.0, 0.016, field));
    }

    // Default Resting State: Gallery-grade Silver-Gelatin Editorial Monochrome
    float luma = dot(photo.rgb, vec3(0.299, 0.587, 0.114));
    float silverTone = smoothstep(0.05, 0.94, luma);
    vec3 silverGelatin = mix(vec3(0.045, 0.046, 0.052), vec3(0.945, 0.928, 0.895), silverTone);

    // Whisper-subtle studio rim separation from Sobel depth gradient
    float texel = 1.0 / 640.0;
    float dx = texture2D(uTexDepth, clamp(finalUv + vec2(texel * 3.0, 0.0), 0.002, 0.998)).r
             - texture2D(uTexDepth, clamp(finalUv - vec2(texel * 3.0, 0.0), 0.002, 0.998)).r;
    float dy = texture2D(uTexDepth, clamp(finalUv + vec2(0.0, texel * 3.0), 0.002, 0.998)).r
             - texture2D(uTexDepth, clamp(finalUv - vec2(0.0, texel * 3.0), 0.002, 0.998)).r;
    float slope = clamp(length(vec2(dx, dy)) * 6.5, 0.0, 1.0);
    float rim = (1.0 - smoothstep(0.30, 0.82, depth)) * 0.35 + slope * 0.55;
    vec3 warmRim = vec3(0.957, 0.941, 0.910);
    vec3 coralAccent = vec3(0.886, 0.427, 0.361);
    silverGelatin += mix(warmRim, coralAccent, 0.25) * clamp(rim, 0.0, 1.0) * 0.22;

    // Vivid Natural Full-Color Studio Lift Inside Fluid Liquid Metaball Mask
    vec3 naturalColor = clamp(mix(vec3(0.5), photo.rgb * 1.04, 1.03), 0.0, 1.0);

    // Whisper-subtle glowing 3D depth-contour hairlines inside revealed mask on desktop (~0.16 opacity)
    if (uMobileMode < 0.5) {
      float contour = smoothstep(0.93, 0.985, sin(depth * 46.0 - uTime * 1.1));
      naturalColor = mix(naturalColor, mix(warmRim, coralAccent, 0.35), contour * 0.16);
    }

    vec3 composed = mix(silverGelatin, naturalColor, reveal);

    // Whisper-thin ~2-3px optical glass rim refraction along razor-crisp reveal edge (zero hazy bloom)
    vec4 photoR = texture2D(uTexPhoto, clamp(finalUv + vec2(0.0025, 0.0), 0.002, 0.998));
    vec4 photoB = texture2D(uTexPhoto, clamp(finalUv - vec2(0.0025, 0.0), 0.002, 0.998));
    vec3 chromaDisp = vec3(photoR.r, photo.g, photoB.b);
    composed = mix(composed, mix(chromaDisp, warmRim, 0.20), rimIntensity * 0.24);

    gl_FragColor = vec4(composed, cleanAlpha);
  }
`;

interface Props {
  replayTrigger: number;
  onIntroLockChange: (locked: boolean) => void;
  onIntroPartingChange?: (parting: boolean) => void;
  onNavigate?: (targetId: string) => void;
}

export function HeroCinemaStage({
  replayTrigger,
  onIntroLockChange,
  onIntroPartingChange,
  onNavigate,
}: Props) {
  const heroSectionRef = useRef<HTMLElement>(null);
  const heroSettleRef = useRef<HTMLDivElement>(null);
  const portraitGlHostRef = useRef<HTMLDivElement>(null);

  const layerBackRef = useRef<HTMLDivElement>(null);
  const layerTypeBackRef = useRef<HTMLDivElement>(null);
  const heroCharRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const charCenterXsRef = useRef<number[]>([]);
  const layerCutoutRef = useRef<HTMLDivElement>(null);
  const layerTypeFrontRef = useRef<HTMLDivElement>(null);
  const portraitZoneRef = useRef<HTMLDivElement>(null);

  // Optical Precision Ring Cursor Refs (Desktop Portrait Hover Only)
  const studioRingRef = useRef<HTMLDivElement>(null);
  const ringCoordsRef = useRef<HTMLSpanElement>(null);
  const ringXQuickRef = useRef<((v: number) => void) | null>(null);
  const ringYQuickRef = useRef<((v: number) => void) | null>(null);

  // Split-Name Ink & Silk-Curve Shutter Refs
  const preloaderWrapRef = useRef<HTMLDivElement>(null);
  const topShutterRef = useRef<HTMLDivElement>(null);
  const botShutterRef = useRef<HTMLDivElement>(null);
  const topSilkPathRef = useRef<SVGPathElement>(null);
  const botSilkPathRef = useRef<SVGPathElement>(null);
  const topFillRef = useRef<HTMLSpanElement>(null);
  const botFillRef = useRef<HTMLSpanElement>(null);
  const seamWrapRef = useRef<HTMLDivElement>(null);
  const accentLaserRef = useRef<HTMLDivElement>(null);
  const bottomCounterRef = useRef<HTMLSpanElement>(null);
  const introTlRef = useRef<gsap.core.Timeline | null>(null);

  const [introActive, setIntroActive] = useState(true);
  const [webglActive, setWebglActive] = useState(true);
  const introDoneRef = useRef(false);

  // Pre-allocated zero-GC ring buffer for 8 GLSL metaball trail points
  const trailPtsRef = useRef<THREE.Vector2[]>(
    Array.from({ length: TRAIL_COUNT }, () => new THREE.Vector2(0.5, 0.5))
  );
  const trailPowerRef = useRef<number[]>(new Array(TRAIL_COUNT).fill(0));
  const trailHeadRef = useRef(0);
  const lastSpawnPosRef = useRef({ u: 0.5, v: 0.5, t: 0, active: false });

  const touchActiveRef = useRef(false);
  const mobileTouchPosRef = useRef({ u: 0.5, v: 0.5 });
  const mobileTouchPowerRef = useRef(0);
  const mobileSweepRef = useRef(-0.4);
  const mobileSweepActiveRef = useRef(false);
  const mobileSweepTweenRef = useRef<gsap.core.Tween | null>(null);
  const mobileScrollRevealRef = useRef(0);
  const needsRenderRef = useRef(true);
  const wakeRenderRef = useRef<() => void>(() => {});
  const layoutCacheRef = useRef({ scrollRatio: 0, isCoarse: false });

  const pointerRef = useRef({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    clientX: -9999,
  });
  const heroVisibleRef = useRef(true);

  const pushTrailNode = (u: number, v: number, power = 1.0) => {
    const idx = trailHeadRef.current;
    trailPtsRef.current[idx].set(u, v);
    trailPowerRef.current[idx] = power;
    trailHeadRef.current = (idx + 1) % TRAIL_COUNT;
  };

  useEffect(() => {
    const ringEl = studioRingRef.current;
    if (ringEl) {
      ringXQuickRef.current = gsap.quickTo(ringEl, 'x', {
        duration: 0.16,
        ease: 'power3.out',
      });
      ringYQuickRef.current = gsap.quickTo(ringEl, 'y', {
        duration: 0.16,
        ease: 'power3.out',
      });
    }
  }, []);

  // Ensure preloader unlocks cleanly only on true unmount
  useEffect(() => {
    return () => {
      onIntroPartingChange?.(true);
      onIntroLockChange(false);
    };
  }, [onIntroLockChange, onIntroPartingChange]);

  // Synchronously remount #split-ink-shutter before paint on initial load & every Replay intro
  useLayoutEffect(() => {
    introDoneRef.current = false;
    setIntroActive(true);
    onIntroLockChange(true);
    onIntroPartingChange?.(false);
  }, [replayTrigger, onIntroLockChange, onIntroPartingChange]);

  // PHASE 1 & 2: EDITORIAL SPLIT-NAME INK & SILK-CURVE SHUTTER (~1.9s, ZERO CLIPPING ON MOBILE/DESKTOP)
  useLayoutEffect(() => {
    if (!introActive) return;

    const preWrap = preloaderWrapRef.current;
    const topShutter = topShutterRef.current;
    const botShutter = botShutterRef.current;
    const topSilkPath = topSilkPathRef.current;
    const botSilkPath = botSilkPathRef.current;
    const topFill = topFillRef.current;
    const botFill = botFillRef.current;
    const seamWrap = seamWrapRef.current;
    const laser = accentLaserRef.current;
    const counterEl = bottomCounterRef.current;
    const heroSettle = heroSettleRef.current;

    if (
      !preWrap ||
      !topShutter ||
      !botShutter ||
      !topFill ||
      !botFill ||
      !seamWrap ||
      !laser ||
      !heroSettle
    ) {
      return;
    }

    const silkCurveObj = { val: 0 };
    const counterObj = { val: 0 };

    const updateSplitSilkCurves = () => {
      const c = silkCurveObj.val;
      if (topSilkPath) {
        const apex = 100 - c * 0.72;
        topSilkPath.setAttribute(
          'd',
          `M0 0 L1440 0 L1440 100 Q720 ${apex.toFixed(1)} 0 100 Z`
        );
      }
      if (botSilkPath) {
        const apex = 0 + c * 0.72;
        botSilkPath.setAttribute(
          'd',
          `M0 0 Q720 ${apex.toFixed(1)} 1440 0 L1440 100 L0 100 Z`
        );
      }
    };
    updateSplitSilkCurves();

    // Frame-0 lock (Exact 50.2% / 50.2% split ensures zero overlap burying Vanshdeep on 390px mobile)
    gsap.set(preWrap, { backgroundColor: '#08080A', display: 'block' });
    gsap.set(topShutter, { yPercent: 0 });
    gsap.set(botShutter, { yPercent: 0 });
    gsap.set([topFill, botFill], { clipPath: 'inset(0 100% 0 0)' });
    gsap.set(laser, { scaleX: 0, transformOrigin: 'left center' });
    gsap.set([seamWrap, counterEl], { opacity: 1 });
    gsap.set(heroSettle, { scale: 1.05, y: 20, transformOrigin: '50% 45%' });
    if (counterEl) counterEl.textContent = '00';

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(heroSettle, { clearProps: 'transform' });
        introDoneRef.current = true;
        setIntroActive(false);
        onIntroPartingChange?.(true);
        onIntroLockChange(false);
      },
    });
    introTlRef.current = tl;

    // Phase 1 (0.0s -> 1.04s): Warm ivory ink sweep + horizon laser trace + 00->100 counter
    tl.to(
      [topFill, botFill],
      {
        clipPath: 'inset(0 0% 0 0)',
        duration: 1.02,
        stagger: 0.04,
        ease: 'power3.inOut',
      },
      0
    )
      .to(
        laser,
        {
          scaleX: 1,
          duration: 1.02,
          ease: 'power3.inOut',
        },
        0
      )
      .to(
        counterObj,
        {
          val: 100,
          duration: 1.02,
          ease: 'power2.inOut',
          onUpdate: () => {
            if (counterEl) {
              counterEl.textContent = Math.round(counterObj.val).toString().padStart(2, '0');
            }
          },
        },
        0
      )
      // Phase 2 (1.04s -> 1.90s): Part cleanly with elastic silk curve straight into Hero
      .add(() => {
        preWrap.style.backgroundColor = 'transparent';
        onIntroPartingChange?.(true);
      }, 1.04)
      .to(
        [seamWrap, counterEl],
        {
          opacity: 0,
          duration: 0.2,
          ease: 'power2.out',
        },
        1.03
      )
      .to(
        silkCurveObj,
        {
          val: 24,
          duration: 0.36,
          ease: 'power2.out',
          onUpdate: updateSplitSilkCurves,
        },
        1.06
      )
      .to(
        silkCurveObj,
        {
          val: 0,
          duration: 0.4,
          ease: 'power3.inOut',
          onUpdate: updateSplitSilkCurves,
        },
        1.42
      )
      .to(
        topShutter,
        {
          yPercent: -112,
          duration: 0.84,
          ease: 'expo.inOut',
        },
        1.05
      )
      .to(
        botShutter,
        {
          yPercent: 112,
          duration: 0.84,
          ease: 'expo.inOut',
        },
        1.05
      )
      .to(
        heroSettle,
        {
          scale: 1,
          y: 0,
          duration: 0.88,
          ease: 'expo.out',
        },
        1.12
      );

    return () => {
      tl.kill();
      gsap.set(heroSettle, { clearProps: 'transform' });
    };
  }, [replayTrigger, introActive, onIntroLockChange, onIntroPartingChange]);

  const completeIntroSilently = () => {
    if (!introActive) return;
    introTlRef.current?.progress(1);
    if (heroSettleRef.current) gsap.set(heroSettleRef.current, { clearProps: 'transform' });
    introDoneRef.current = true;
    setIntroActive(false);
    onIntroPartingChange?.(true);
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

  // Zero-Upload Three.js 2.5D Depth-Turn Shader + 8-Node GLSL Metaball Loop
  useEffect(() => {
    const heroEl = heroSectionRef.current;
    const glHost = portraitGlHostRef.current;
    if (!heroEl || !glHost) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let geometry: THREE.PlaneGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let photoTex: THREE.Texture | null = null;
    let depthTex: THREE.Texture | null = null;

    const onContextLost = (e: Event) => {
      e.preventDefault();
      renderer = null;
      setWebglActive(false);
    };

    try {
      const probe = document.createElement('canvas');
      const hasGL = Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
      if (!hasGL) throw new Error('WebGL unavailable');

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.touchAction = 'pan-y';
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);

      glHost.innerHTML = '';
      glHost.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      camera.position.z = 2.95;

      const loader = new THREE.TextureLoader();
      const configureTex = (tex: THREE.Texture) => {
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        tex.colorSpace = THREE.NoColorSpace;
        return tex;
      };

      photoTex = configureTex(
        loader.load(PORTFOLIO_DATA.profile.portrait, () => {
          needsRenderRef.current = true;
          wakeRenderRef.current();
        })
      );
      depthTex = configureTex(
        loader.load('/assets/portrait-depth.png', () => {
          needsRenderRef.current = true;
          wakeRenderRef.current();
        })
      );

      material = new THREE.ShaderMaterial({
        vertexShader: PORTRAIT_VERT_SHADER,
        fragmentShader: PORTRAIT_FRAG_SHADER,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTexPhoto: { value: photoTex },
          uTexDepth: { value: depthTex },
          uTrail: { value: trailPtsRef.current },
          uTrailPower: { value: trailPowerRef.current },
          uAspect: { value: 1.0 },
          uMobileMode: { value: 0.0 },
          uSweepProgress: { value: -0.4 },
          uTouchPos: { value: new THREE.Vector2(0.5, 0.5) },
          uTouchPower: { value: 0.0 },
          uScrollReveal: { value: 0.0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uStrength: { value: 0.024 },
          uTime: { value: 0 },
        },
      });

      geometry = new THREE.PlaneGeometry(2.04, 2.04, 1, 1);
      scene.add(new THREE.Mesh(geometry, material));
      setWebglActive(true);
    } catch {
      setWebglActive(false);
    }

    const updateGlSize = () => {
      if (!renderer || !camera || !material) return;
      const w = Math.max(220, glHost.clientWidth);
      const h = Math.max(220, glHost.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      material.uniforms.uAspect.value = w / h;
      needsRenderRef.current = true;
    };
    updateGlSize();

    const updateLayoutCache = () => {
      const wasCoarse = layoutCacheRef.current.isCoarse;
      const nextCoarse =
        window.matchMedia('(pointer: coarse)').matches ||
        ('ontouchstart' in window && window.innerWidth < 1024);
      layoutCacheRef.current.isCoarse = nextCoarse;
      layoutCacheRef.current.scrollRatio = Math.min(
        1.25,
        Math.max(0, window.scrollY / Math.max(1, window.innerHeight))
      );
      if (nextCoarse) {
        mobileScrollRevealRef.current = Math.min(0.85, Math.max(0, (window.scrollY / 240) * 0.85));
      } else {
        mobileScrollRevealRef.current = 0;
      }
      if (material) {
        material.uniforms.uMobileMode.value = nextCoarse ? 1.0 : 0.0;
        material.uniforms.uScrollReveal.value = mobileScrollRevealRef.current;
      }
      charCenterXsRef.current = heroCharRefs.current.map((ch) => {
        if (!ch) return -9999;
        const r = ch.getBoundingClientRect();
        return r.left + r.width / 2;
      });
      if (wasCoarse !== nextCoarse) {
        needsRenderRef.current = true;
        wakeRenderRef.current();
      }
    };
    updateLayoutCache();
    document.fonts?.ready?.then(updateLayoutCache);

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            updateGlSize();
            updateLayoutCache();
            wakeRenderRef.current();
          })
        : null;
    ro?.observe(heroEl);
    ro?.observe(glHost);

    const onPointerMove = (e: PointerEvent) => {
      if (layoutCacheRef.current.isCoarse || e.pointerType === 'touch') return;
      const rect = heroEl.getBoundingClientRect();
      const px = (e.clientX - rect.left) / Math.max(1, rect.width);
      const py = (e.clientY - rect.top) / Math.max(1, rect.height);
      const p = pointerRef.current;

      p.tx = Math.max(-1, Math.min(1, px * 2 - 1));
      p.ty = Math.max(-1, Math.min(1, -(py * 2 - 1)));
      p.clientX = e.clientX;

      // Exact 1:1 non-inverted portrait UV coordinates:
      // HTML ny=0 (top turban) -> GLSL vUv.y=1.0 (top turban)
      const cRect = portraitZoneRef.current?.getBoundingClientRect();
      if (cRect) {
        const u = (e.clientX - cRect.left) / Math.max(1, cRect.width);
        const nyHtml = (e.clientY - cRect.top) / Math.max(1, cRect.height);
        if (u >= 0 && u <= 1 && nyHtml >= 0 && nyHtml <= 1) {
          const v = 1.0 - nyHtml;
          const now = performance.now();
          const last = lastSpawnPosRef.current;
          const dist = Math.hypot(u - last.u, v - last.v);
          if (!last.active || dist > 0.018 || now - last.t > 38) {
            pushTrailNode(u, v, 1.0);
            last.u = u;
            last.v = v;
            last.t = now;
            last.active = true;
          } else {
            // Keep leading node warm while pointer rests on a spot
            const prevIdx = (trailHeadRef.current - 1 + TRAIL_COUNT) % TRAIL_COUNT;
            trailPtsRef.current[prevIdx].set(u, v);
            trailPowerRef.current[prevIdx] = 1.0;
          }
        } else {
          lastSpawnPosRef.current.active = false;
        }
      }
    };

    const onPointerLeave = () => {
      const p = pointerRef.current;
      p.tx = 0;
      p.ty = 0;
      lastSpawnPosRef.current.active = false;
    };

    const onScrollPassive = () => {
      layoutCacheRef.current.scrollRatio = Math.min(
        1.25,
        Math.max(0, window.scrollY / Math.max(1, window.innerHeight))
      );
      if (layoutCacheRef.current.isCoarse) {
        const nextReveal = Math.min(0.85, Math.max(0, (window.scrollY / 240) * 0.85));
        if (Math.abs(nextReveal - mobileScrollRevealRef.current) > 0.002) {
          mobileScrollRevealRef.current = nextReveal;
          needsRenderRef.current = true;
        }
        needsRenderRef.current = true;
        wakeRenderRef.current();
      }
      charCenterXsRef.current = heroCharRefs.current.map((ch) => {
        if (!ch) return -9999;
        const r = ch.getBoundingClientRect();
        return r.left + r.width / 2;
      });
    };

    heroEl.addEventListener('pointermove', onPointerMove, { passive: true });
    heroEl.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('scroll', onScrollPassive, { passive: true });

    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          const isVis = entries[0]?.isIntersecting ?? true;
          heroVisibleRef.current = isVis;
          if (isVis) {
            needsRenderRef.current = true;
            wakeRenderRef.current();
          }
        },
        { threshold: 0.01 }
      );
      io.observe(heroEl);
    }

    let rafId = 0;
    let lastTime = performance.now();

    const applyDepthParallax = (scrollRatio: number, px: number, py: number) => {
      const backScrollY = scrollRatio * 42;
      const portraitScrollY = scrollRatio * 14;
      const frontScrollY = scrollRatio * -26;

      if (layerBackRef.current) {
        layerBackRef.current.style.transform = `translate3d(${(px * -10).toFixed(1)}px, ${(py * 8).toFixed(1)}px, 0)`;
      }
      if (layerTypeBackRef.current) {
        layerTypeBackRef.current.style.transform = `translate3d(${(px * -14).toFixed(1)}px, ${(py * 8 + backScrollY).toFixed(1)}px, 0)`;
      }
      if (layerCutoutRef.current) {
        layerCutoutRef.current.style.transform = `perspective(1200px) rotateY(${(px * 3.5).toFixed(2)}deg) rotateX(${(py * -3.5).toFixed(2)}deg) translate3d(${(px * 7).toFixed(1)}px, ${(py * -6 + portraitScrollY).toFixed(1)}px, 0)`;
      }
      if (layerTypeFrontRef.current) {
        layerTypeFrontRef.current.style.transform = `translate3d(${(px * 16).toFixed(1)}px, ${(py * -9 + frontScrollY).toFixed(1)}px, 0)`;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!heroVisibleRef.current) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;
      const tSec = now * 0.001;

      const { scrollRatio, isCoarse } = layoutCacheRef.current;
      const p = pointerRef.current;

      if (isCoarse) {
        // Mobile demand-driven loop: runs strictly during darkroom entrance sweep, touch/decay, or scroll
        if (touchActiveRef.current) {
          mobileTouchPowerRef.current = Math.min(1.0, mobileTouchPowerRef.current + dt * 10.0);
        } else if (mobileTouchPowerRef.current > 0) {
          mobileTouchPowerRef.current = Math.max(0, mobileTouchPowerRef.current - dt / 0.35);
          if (mobileTouchPowerRef.current === 0) {
            p.tx = 0;
            p.ty = 0;
          }
        }

        const lerpAmt = 1 - Math.exp(-9.0 * dt);
        p.x += (p.tx - p.x) * lerpAmt;
        p.y += (p.ty - p.y) * lerpAmt;

        if (!touchActiveRef.current && Math.abs(p.tx) < 0.001 && Math.abs(p.x) < 0.002) p.x = 0;
        if (!touchActiveRef.current && Math.abs(p.ty) < 0.001 && Math.abs(p.y) < 0.002) p.y = 0;

        if (material && renderer && scene && camera) {
          material.uniforms.uMobileMode.value = 1.0;
          material.uniforms.uSweepProgress.value = mobileSweepRef.current;
          material.uniforms.uTouchPos.value.set(
            mobileTouchPosRef.current.u,
            mobileTouchPosRef.current.v
          );
          material.uniforms.uTouchPower.value = mobileTouchPowerRef.current;
          material.uniforms.uScrollReveal.value = mobileScrollRevealRef.current;
          material.uniforms.uPointer.value.set(p.x, p.y);
          material.uniforms.uTime.value = tSec;

          const wPerf = window as unknown as { __perfTicks?: { heroGl: number; matter: number } };
          if (!wPerf.__perfTicks) wPerf.__perfTicks = { heroGl: 0, matter: 0 };
          wPerf.__perfTicks.heroGl += 1;

          renderer.render(scene, camera);
        }
        needsRenderRef.current = false;

        applyDepthParallax(scrollRatio, p.x, p.y);

        const stillMoving =
          mobileSweepActiveRef.current ||
          touchActiveRef.current ||
          mobileTouchPowerRef.current > 0.001 ||
          Math.abs(p.x - p.tx) > 0.002 ||
          Math.abs(p.y - p.ty) > 0.002;

        if (stillMoving && heroVisibleRef.current) {
          rafId = requestAnimationFrame(tick);
        }
        return;
      }

      // Desktop continuous 60fps cursor-driven GLSL metaball path (untouched)
      rafId = requestAnimationFrame(tick);

      const wPerf = window as unknown as { __perfTicks?: { heroGl: number; matter: number } };
      if (!wPerf.__perfTicks) wPerf.__perfTicks = { heroGl: 0, matter: 0 };
      wPerf.__perfTicks.heroGl += 1;

      const pw = trailPowerRef.current;
      const decayRate = dt * 1.32;
      for (let i = 0; i < TRAIL_COUNT; i++) {
        if (pw[i] > 0) pw[i] = Math.max(0, pw[i] - decayRate);
      }

      const lerpAmt = 1 - Math.exp(-8.5 * dt);
      p.x += (p.tx - p.x) * lerpAmt;
      p.y += (p.ty - p.y) * lerpAmt;

      if (material && renderer && scene && camera) {
        material.uniforms.uMobileMode.value = 0.0;
        material.uniforms.uPointer.value.set(p.x, p.y);
        material.uniforms.uTime.value = tSec;
        renderer.render(scene, camera);
      }

      applyDepthParallax(scrollRatio, p.x, p.y);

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

    wakeRenderRef.current = () => {
      if (!rafId && heroVisibleRef.current) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      io?.disconnect();
      ro?.disconnect();
      heroEl.removeEventListener('pointermove', onPointerMove);
      heroEl.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScrollPassive);
      renderer?.domElement.removeEventListener('webglcontextlost', onContextLost);
      geometry?.dispose();
      material?.dispose();
      photoTex?.dispose();
      depthTex?.dispose();
      renderer?.dispose();
    };
  }, []);

  // Mobile Arrival Choreography: single 1.5s Diagonal Darkroom Key-Light Sweep (-0.4 -> 1.4) when shutter opens
  useEffect(() => {
    mobileSweepTweenRef.current?.kill();
    mobileSweepTweenRef.current = null;

    if (introActive) {
      mobileSweepRef.current = -0.4;
      mobileSweepActiveRef.current = false;
      needsRenderRef.current = true;
      wakeRenderRef.current();
      return;
    }

    if (!layoutCacheRef.current.isCoarse) return;

    const sweepObj = { progress: -0.4 };
    mobileSweepRef.current = -0.4;
    mobileSweepActiveRef.current = true;
    needsRenderRef.current = true;
    wakeRenderRef.current();

    mobileSweepTweenRef.current = gsap.to(sweepObj, {
      progress: 1.4,
      duration: 1.5,
      ease: 'power2.inOut',
      onUpdate: () => {
        mobileSweepRef.current = sweepObj.progress;
        const arc = Math.sin(Math.max(0, Math.min(1, (sweepObj.progress + 0.4) / 1.8)) * Math.PI);
        if (!touchActiveRef.current) {
          pointerRef.current.tx = arc * 0.18;
          pointerRef.current.ty = arc * -0.10;
        }
        needsRenderRef.current = true;
        wakeRenderRef.current();
      },
      onComplete: () => {
        mobileSweepRef.current = 1.4;
        mobileSweepActiveRef.current = false;
        if (!touchActiveRef.current) {
          pointerRef.current.tx = 0;
          pointerRef.current.ty = 0;
        }
        needsRenderRef.current = true;
        wakeRenderRef.current();
      },
    });

    return () => {
      mobileSweepTweenRef.current?.kill();
      mobileSweepTweenRef.current = null;
      mobileSweepActiveRef.current = false;
    };
  }, [introActive]);

  const handlePortraitMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const localX = e.clientX - r.left;
    const localY = e.clientY - r.top;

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
    touchActiveRef.current = true;
    const r = e.currentTarget.getBoundingClientRect();
    const u = Math.max(0, Math.min(1, (touch.clientX - r.left) / Math.max(1, r.width)));
    const nyHtml = Math.max(0, Math.min(1, (touch.clientY - r.top) / Math.max(1, r.height)));
    const v = 1.0 - nyHtml;
    mobileTouchPosRef.current = { u, v };
    mobileTouchPowerRef.current = 1.0;
    pointerRef.current.tx = Math.max(-1, Math.min(1, u * 2 - 1));
    pointerRef.current.ty = Math.max(-1, Math.min(1, -(nyHtml * 2 - 1)));
    needsRenderRef.current = true;
    wakeRenderRef.current();
  };

  const handlePortraitTouchEnd = () => {
    touchActiveRef.current = false;
    pointerRef.current.tx = 0;
    pointerRef.current.ty = 0;
    needsRenderRef.current = true;
    wakeRenderRef.current();
  };

  return (
    <section
      id="hero-stage"
      ref={heroSectionRef}
      onClick={introActive ? completeIntroSilently : undefined}
      onMouseLeave={() => {
        if (studioRingRef.current) studioRingRef.current.style.opacity = '0';
      }}
      className={`section-contain relative h-[100dvh] min-h-[640px] max-h-[1080px] w-full overflow-hidden flex flex-col justify-between bg-[#08080A] text-[#F4F0E8] ${
        introActive ? 'cursor-pointer' : ''
      }`}
    >
      {/* Subtle 4px Engineering Registration Ticks */}
      <span aria-hidden="true" className="pointer-events-none absolute top-20 left-5 h-2 w-2 border-l border-t border-[#F4F0E8]/15 hidden md:block z-10" />
      <span aria-hidden="true" className="pointer-events-none absolute top-20 right-5 h-2 w-2 border-r border-t border-[#F4F0E8]/15 hidden md:block z-10" />

      {/* Live Hero Settle Wrapper (Locked Strictly Inside 100dvh Above the Fold) */}
      <div
        ref={heroSettleRef}
        className="relative h-full w-full flex flex-col justify-between pt-14 sm:pt-16 will-change-transform"
      >
        {/* Static Pre-Rendered Silk Contour Field + GPU Radial Rim Light (Zero Per-Frame 2D Canvas Draw) */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        >
          {BACKDROP_CONTOUR_PATHS.map((p, idx) => (
            <path
              key={idx}
              d={p.d}
              fill="none"
              stroke={p.accent ? 'rgba(226, 109, 92, 0.08)' : 'rgba(244, 240, 232, 0.036)'}
              strokeWidth={p.accent ? 1 : 0.8}
            />
          ))}
        </svg>
        <div
          ref={layerBackRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] will-change-transform"
          style={{
            background:
              'radial-gradient(circle at 50% 46%, rgba(244,240,232,0.17) 0%, rgba(200,62,43,0.08) 32%, transparent 64%)',
          }}
        />

        {/* 4-Layer Studio 2.5D Stage (Balanced ~20-25% Turban Overlap & 100dvh Safe Fit) */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 md:px-14 lg:pr-20 flex-1 min-h-0 flex flex-col items-center justify-center py-1">
          <div className="relative w-full flex flex-col items-center justify-center">
            {/* Layer 1: Monumental Display Surname (~72-80% visibly clear above turban crown) */}
            <div
              ref={layerTypeBackRef}
              className="pointer-events-none relative z-10 w-full max-w-full text-center select-none will-change-transform -mb-6 sm:-mb-10 lg:-mb-14"
            >
              <h1
                id="hero-vanshdeep-heading"
                aria-label="Vanshdeep"
                className="inline-block max-w-full font-display font-bold text-[clamp(2.85rem,13.5vw,4.2rem)] md:text-[clamp(4.4rem,10.2vw,10.4rem)] leading-[0.94] tracking-[-0.03em] md:tracking-[-0.04em] text-[#F4F0E8]"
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

            {/* Layer 2: Enlarged Commanding 2.5D Depth Portrait + Zero-Upload GLSL Metaball Reveal */}
            <div
              ref={layerCutoutRef}
              className="relative z-20 h-[min(340px,43dvh)] sm:h-[min(450px,54dvh)] md:h-[min(560px,58dvh)] max-h-[620px] aspect-square will-change-transform"
            >
              <div
                id="hero-portrait-hover-zone"
                ref={portraitZoneRef}
                onMouseEnter={handlePortraitMouseMove}
                onMouseMove={handlePortraitMouseMove}
                onMouseLeave={() => {
                  if (studioRingRef.current) studioRingRef.current.style.opacity = '0';
                }}
                onTouchStart={handlePortraitTouch}
                onTouchMove={handlePortraitTouch}
                onTouchEnd={handlePortraitTouchEnd}
                onTouchCancel={handlePortraitTouchEnd}
                className="relative h-full w-full md:cursor-none"
                style={{ touchAction: 'pan-y' }}
              >
                <div
                  ref={portraitGlHostRef}
                  className={`absolute inset-0 h-full w-full ${webglActive ? 'opacity-100' : 'opacity-0'}`}
                />

                {/* Preloaded Fallback & Health-Verified Portrait Asset */}
                <img
                  src={PORTFOLIO_DATA.profile.portrait}
                  alt={PORTFOLIO_DATA.profile.name}
                  className={`h-full w-full object-contain grayscale contrast-[1.08] select-none pointer-events-none ${
                    webglActive ? 'opacity-0' : 'opacity-100'
                  }`}
                  style={{
                    maskImage:
                      'radial-gradient(ellipse 68% 82% at 50% 42%, black 52%, transparent 98%)',
                    WebkitMaskImage:
                      'radial-gradient(ellipse 68% 82% at 50% 42%, black 52%, transparent 98%)',
                  }}
                />
                <img
                  src="/assets/portrait-depth.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 right-0 h-px w-px opacity-0 select-none"
                />
              </div>
            </div>

            {/* Layer 3: Foreground Singh Bagga Signature */}
            <div
              ref={layerTypeFrontRef}
              className="pointer-events-none relative z-30 -mt-9 sm:-mt-16 md:-mt-20 text-center select-none will-change-transform pb-1 overflow-visible"
            >
              <p
                id="hero-bagga-heading"
                className="font-serif italic font-normal text-[clamp(2.45rem,7vw,6.8rem)] leading-[1.25] pb-[0.22em] -mb-[0.22em] tracking-[-0.02em] text-[#F4F0E8] overflow-visible"
                style={{
                  textShadow: '0 8px 30px rgba(8, 8, 10, 0.92)',
                }}
              >
                Singh Bagga
              </p>
            </div>
          </div>
        </div>

        {/* Hero Bottom Bar (Crisp 1-Line Intro Optically Flush With Unclipped Orbital Badge) */}
        <footer className="relative z-30 shrink-0 mx-auto w-full max-w-[1440px] px-6 md:px-14 lg:pr-20 pb-6 md:pb-8 flex items-center justify-between gap-4 sm:gap-6">
          <p
            id="hero-intro-line"
            className="text-sm md:text-[15px] leading-snug text-[#F4F0E8]/75 md:whitespace-nowrap max-w-[230px] sm:max-w-none"
          >
            {PORTFOLIO_DATA.profile.heroIntro}
          </p>

          {/* Magnetic Orbital Scroll Badge */}
          <a
            href="#kinetic-marquee"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate('kinetic-marquee');
              }
            }}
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
            className="relative flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 items-center justify-center rounded-full text-[#F4F0E8]/90 hover:text-[#C83E2B] transition-transform duration-200 ease-out"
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

      {/* Software-Engineer Optical Precision Ring Cursor (Desktop Portrait Only) */}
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
          PRELOADER: EDITORIAL SPLIT-NAME INK & SILK-CURVE SHUTTER (~1.9s)
          (Exact 50.2% split prevents bottom shutter overlapping Vanshdeep on 390px!)
      ======================================================================== */}
      {introActive && (
        <div
          id="split-ink-shutter"
          ref={preloaderWrapRef}
          role="status"
          aria-label="Loading portfolio"
          className="fixed inset-x-0 -top-12 -bottom-24 h-[calc(100lvh+144px)] min-h-[calc(100dvh+144px)] w-full z-[9999] bg-[#08080A] overflow-hidden cursor-pointer select-none will-change-transform"
        >
          {/* Viewport-Aligned Registration Ticks & Counter (Stays Cleanly Inside Visible Screen) */}
          <div className="pointer-events-none fixed inset-0 h-[100dvh] z-30">
            <span aria-hidden="true" className="absolute top-6 left-6 h-2 w-2 border-l border-t border-[#F4F0E8]/30" />
            <span aria-hidden="true" className="absolute top-6 right-6 h-2 w-2 border-r border-t border-[#F4F0E8]/30" />
            <span aria-hidden="true" className="absolute bottom-6 left-6 h-2 w-2 border-l border-b border-[#F4F0E8]/30" />
            <span aria-hidden="true" className="absolute bottom-6 right-6 h-2 w-2 border-r border-b border-[#F4F0E8]/30" />
            <span
              ref={bottomCounterRef}
              className="absolute bottom-7 right-7 sm:bottom-9 sm:right-11 font-mono text-xs sm:text-sm font-medium tabular-nums tracking-[0.12em] text-[#F4F0E8]/75"
            >
              00
            </span>
          </div>

          {/* Top Obsidian Shutter (Extends -48px past overscroll, seam aligned to 50dvh center) */}
          <div
            ref={topShutterRef}
            style={{ top: 0, height: 'calc(3rem + 50dvh + 2px)' }}
            className="absolute inset-x-0 flex items-end justify-center pb-4 sm:pb-6 overflow-visible will-change-transform"
          >
            <svg
              viewBox="0 0 1440 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <path
                ref={topSilkPathRef}
                fill="#08080A"
                d="M0 0 L1440 0 L1440 100 Q720 100 0 100 Z"
              />
            </svg>

            <div className="relative z-10 px-4">
              <span
                aria-hidden="true"
                className="block font-display font-bold text-[clamp(2.2rem,11vw,7rem)] leading-[1.08] pb-[0.12em] tracking-[-0.03em] sm:tracking-[-0.04em] whitespace-nowrap text-transparent"
                style={{ WebkitTextStroke: '1.25px rgba(244,240,232,0.22)' }}
              >
                Vanshdeep
              </span>
              <span
                ref={topFillRef}
                className="absolute inset-0 px-4 font-display font-bold text-[clamp(2.2rem,11vw,7rem)] leading-[1.08] pb-[0.12em] tracking-[-0.03em] sm:tracking-[-0.04em] whitespace-nowrap text-[#F4F0E8]"
                style={{ clipPath: 'inset(0 100% 0 0)' }}
              >
                Vanshdeep
              </span>
            </div>
          </div>

          {/* Bottom Obsidian Shutter (Seam at 50dvh center, extends -bottom-24 past iOS Safari bar) */}
          <div
            ref={botShutterRef}
            style={{ top: 'calc(3rem + 50dvh - 2px)', bottom: 0 }}
            className="absolute inset-x-0 flex items-start justify-center pt-4 sm:pt-6 overflow-visible will-change-transform"
          >
            <svg
              viewBox="0 0 1440 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <path
                ref={botSilkPathRef}
                fill="#08080A"
                d="M0 0 Q720 0 1440 0 L1440 100 L0 100 Z"
              />
            </svg>

            <div className="relative z-10 px-4">
              <span
                aria-hidden="true"
                className="block font-serif italic font-normal text-[clamp(2.05rem,8vw,6.4rem)] leading-[1.08] pb-[0.12em] tracking-[-0.02em] whitespace-nowrap text-transparent"
                style={{ WebkitTextStroke: '1.25px rgba(244,240,232,0.22)' }}
              >
                Singh Bagga
              </span>
              <span
                ref={botFillRef}
                className="absolute inset-0 px-4 font-serif italic font-normal text-[clamp(2.05rem,8vw,6.4rem)] leading-[1.08] pb-[0.12em] tracking-[-0.02em] whitespace-nowrap text-[#F4F0E8]"
                style={{ clipPath: 'inset(0 100% 0 0)' }}
              >
                Singh Bagga
              </span>
            </div>
          </div>

          {/* Center 1px Horizon Hairline + #C83E2B/#e26d5c Laser Trace */}
          <div
            ref={seamWrapRef}
            aria-hidden="true"
            style={{ top: 'calc(3rem + 50dvh)' }}
            className="pointer-events-none absolute inset-x-0 -translate-y-1/2 h-[1px] bg-[#F4F0E8]/15 z-20"
          >
            <div
              ref={accentLaserRef}
              className="h-[1.5px] w-full bg-gradient-to-r from-[#C83E2B] via-[#e26d5c] to-[#C83E2B] origin-left scale-x-0 will-change-transform"
            />
          </div>
        </div>
      )}
    </section>
  );
}
