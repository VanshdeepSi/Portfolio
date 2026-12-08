import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const REFRACT_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const REFRACT_FRAG = `
  uniform sampler2D uTexture;
  uniform vec2 uMouse;
  uniform float uVelocity;
  uniform float uTime;
  uniform vec2 uRes;
  uniform vec2 uTexRes;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 res, vec2 texRes) {
    float rScreen = res.x / max(1.0, res.y);
    float rTex = texRes.x / max(1.0, texRes.y);
    vec2 scaled = uv;
    if (rScreen > rTex) {
      float scale = rTex / rScreen;
      scaled.y = uv.y * scale + (1.0 - scale);
    } else {
      float scale = rScreen / rTex;
      scaled.x = uv.x * scale + (1.0 - scale) * 0.5;
    }
    return scaled;
  }

  void main() {
    vec2 baseUv = coverUv(vUv, uRes, uTexRes);
    vec2 aspect = vec2(uRes.x / max(1.0, uRes.y), 1.0);
    vec2 delta = (vUv - uMouse) * aspect;
    float dist = length(delta);

    float wave = sin(dist * 24.0 - uTime * 5.2) * exp(-dist * 4.2);
    float lens = exp(-dist * 3.5);
    float strength = 0.012 + min(0.024, uVelocity * 0.018);

    vec2 dir = dist > 0.0001 ? normalize(delta) : vec2(0.0);
    vec2 disp = dir * (wave * 0.012 + lens * -strength);

    float chroma = strength * 0.42 * (lens + abs(wave));
    float r = texture2D(uTexture, clamp(baseUv + disp + dir * chroma, 0.002, 0.998)).r;
    float g = texture2D(uTexture, clamp(baseUv + disp, 0.002, 0.998)).g;
    float b = texture2D(uTexture, clamp(baseUv + disp - dir * chroma, 0.002, 0.998)).b;

    gl_FragColor = vec4(r, g, b, 1.0);
  }
`;

export function LiquidProjectCanvas({
  imageSrc,
  pointerPosRef,
}: {
  imageSrc: string;
  pointerPosRef: React.MutableRefObject<{ nx: number; ny: number; vel: number }>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.OrthographicCamera | null = null;
    let geo: THREE.PlaneGeometry | null = null;
    let mat: THREE.ShaderMaterial | null = null;
    let texture: THREE.Texture | null = null;
    let disposed = false;
    let isVisible = true;
    let initialPainted = false;

    const onContextLost = (e: Event) => {
      e.preventDefault();
      canvas.style.display = 'none';
      renderer = null;
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    try {
      const probeCanvas = document.createElement('canvas');
      const hasWebGL = Boolean(
        probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl')
      );
      if (!hasWebGL) {
        canvas.style.display = 'none';
        return;
      }

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        depth: false,
        stencil: false,
        antialias: false,
        powerPreference: 'high-performance',
      });
      const w = Math.max(100, parent.clientWidth);
      const h = Math.max(100, parent.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(w, h);

      scene = new THREE.Scene();
      camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      geo = new THREE.PlaneGeometry(2, 2);

      const loader = new THREE.TextureLoader();
      texture = loader.load(imageSrc, (tex) => {
        if (disposed || !mat) return;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        const img = tex.image as HTMLImageElement | undefined;
        if (img?.width && img?.height) {
          mat.uniforms.uTexRes.value.set(img.width, img.height);
        }
        initialPainted = false;
      });

      mat = new THREE.ShaderMaterial({
        vertexShader: REFRACT_VERT,
        fragmentShader: REFRACT_FRAG,
        transparent: true,
        uniforms: {
          uTexture: { value: texture },
          uMouse: { value: new THREE.Vector2(0.5, 0.5) },
          uVelocity: { value: 0 },
          uTime: { value: 0 },
          uRes: { value: new THREE.Vector2(w, h) },
          uTexRes: { value: new THREE.Vector2(1440, 900) },
        },
      });
      scene.add(new THREE.Mesh(geo, mat));
    } catch {
      return;
    }

    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
        },
        { rootMargin: '200px 0px', threshold: 0.01 }
      );
      io.observe(parent);
    }

    let rafId = 0;
    const smooth = { x: 0.5, y: 0.5, v: 0 };
    const tick = (t: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      if (!isVisible) return;

      const target = pointerPosRef.current;
      const dx = Math.abs(target.nx - smooth.x);
      const dy = Math.abs(1 - target.ny - smooth.y);
      smooth.x += (target.nx - smooth.x) * 0.16;
      smooth.y += (1 - target.ny - smooth.y) * 0.16;
      smooth.v += (target.vel - smooth.v) * 0.14;

      const rippleEnergy = Math.max(smooth.v, dx, dy);
      if (initialPainted && rippleEnergy <= 0.002) return;

      if (mat && renderer && scene && camera) {
        mat.uniforms.uTime.value = t * 0.001;
        mat.uniforms.uMouse.value.set(smooth.x, smooth.y);
        mat.uniforms.uVelocity.value = smooth.v;
        renderer.render(scene, camera);
        initialPainted = true;
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      io?.disconnect();
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      texture?.dispose();
      geo?.dispose();
      mat?.dispose();
      renderer?.dispose();
    };
  }, [imageSrc, pointerPosRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
