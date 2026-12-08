export interface ProjectArchitecture {
  interface: string;
  logic: string;
  infrastructure: string;
}

export interface ProjectTheme {
  bg: string;
  cardBg: string;
  accent: string;
  polarity: 'dark' | 'light';
}

export interface PortfolioProject {
  id: string;
  index: string;
  title: string;
  tagline: string;
  year: string;
  category: string;
  role: string;
  summary: string;
  challenge: string;
  solution: string;
  highlights: string[];
  architecture: ProjectArchitecture;
  libraries: string[];
  liveUrl?: string;
  repoUrl?: string;
  image: string;
  featured: boolean;
  theme: ProjectTheme;
}

export type SkillCategory =
  | 'Frontend & Motion'
  | 'Languages & Core'
  | 'Applied AI'
  | 'Infrastructure';

export interface SkillLibraryItem {
  id: string;
  name: string;
  category: SkillCategory;
  iconKey: string;
  tier: 'core' | 'daily' | 'specialized';
  usedInProjectIds: string[];
}

export interface JourneyMilestone {
  id: string;
  period: string;
  kind: 'EDUCATION' | 'EXPERIENCE' | 'COMMUNITY' | 'FLAGSHIP';
  title: string;
  organization: string;
  location: string;
  detail: string;
}

export const PORTFOLIO_DATA = {
  profile: {
    name: 'Vanshdeep Singh Bagga',
    shortName: 'Vanshdeep Singh',
    monogram: 'VSB',
    handle: 'VanshdeepSi',
    roleHeadline: 'Electronics & Computer Engineering · Full-Stack & Applied AI',
    heroIntro:
      'Electronics & Computer Engineering student at TIET crafting fast web products, interactive interfaces, and practical AI.',
    studioPassBio:
      'Currently studying at TIET Patiala, splitting time between shipping full-stack web apps, exploring creative frontend craft, and training applied ML models.',
    location: 'Patiala / Delhi, IN',
    coordinates: '30.3564° N · 76.3647° E',
    portrait: '/assets/portrait.png',
    email: 'vanshdeepsb@gmail.com',
    availability: 'OPEN TO SWE & APPLIED AI INTERNSHIPS · 2026–2027',
    socials: [
      { label: 'GitHub', value: 'github.com/VanshdeepSi', href: 'https://github.com/VanshdeepSi' },
      { label: 'LinkedIn', value: 'linkedin.com/in/vanshdeepsi', href: 'https://linkedin.com/in/vanshdeepsi' },
      { label: 'Email', value: 'vanshdeepsb@gmail.com', href: 'mailto:vanshdeepsb@gmail.com' },
    ],
  },
  projects: [
    {
      id: 'meridian',
      index: '01',
      title: 'MERIDIAN',
      tagline: 'Interactive 3D Web Showcase across four explorable valley chapters.',
      year: '2026',
      category: 'Interactive 3D Web',
      role: 'Web & 3D Platform Developer',
      summary:
        'Interactive 3D WebGL exhibition built into a single valley spanning four thematic chapters (Origins, Grounds, Arena, Horizon) with scroll entry, guided auto-flight, and an interactive map.',
      challenge:
        'Deliver an atmospheric 3D valley environment with reflective water, multi-chapter camera transitions, and live navigation controls while maintaining smooth WebGL frame rates.',
      solution:
        'Built an interactive Three.js / WebGL showcase with real-time planar reflections, guided Auto-Flight camera choreography, Hide UI / Map modes, and edge delivery via Cloudflare Workers.',
      highlights: [
        'Four 3D valley chapters: Origins, Grounds, Arena, and Horizon.',
        'Scroll-driven entry, guided Auto-Flight tour, interactive Map view, and Hide UI mode.',
        'Deployed globally on Cloudflare Workers (meridian.vanshdeepsb.workers.dev).',
      ],
      architecture: {
        interface: 'WebGL 3D Scene + Chapter HUD & Guided Auto-Flight',
        logic: 'Scroll & Camera Path Interpolation Across 04 Valley Chapters',
        infrastructure: 'Vite Production Bundle + Cloudflare Workers Edge',
      },
      libraries: ['React', 'TypeScript', 'Three.js', 'GSAP', 'Vite', 'Cloudflare Workers'],
      liveUrl: 'https://meridian.vanshdeepsb.workers.dev',
      image: '/assets/projects/meridian.png',
      featured: true,
      theme: { bg: '#161310', cardBg: '#161310', accent: '#D4A359', polarity: 'dark' },
    },
    {
      id: 'car-planet',
      index: '02',
      title: 'Car Planet',
      tagline: 'Full-stack automotive dealership platform & inventory system.',
      year: '2026',
      category: 'Full-Stack Product',
      role: 'Full-Stack Developer',
      summary:
        'End-to-end commercial dealership platform live at carplanet.live, featuring real-time vehicle inventory, EMI estimation, Monday-blocked test-drive booking, WhatsApp dealer notifications, and an admin suite.',
      challenge:
        'Replace unstructured buyer inquiries with a fast commercial storefront enforcing showroom booking rules and private inventory management.',
      solution:
        'Built a Next.js 14 + TypeScript web platform backed by Supabase PostgreSQL, complete with automated WhatsApp buyer alerts, a gated admin panel, and an internal 9:16 vertical reel workflow.',
      highlights: [
        'Live custom-domain deployment (carplanet.live) with active dealer inventory.',
        'Instant WhatsApp notifications triggered on test-drive bookings and buyer leads.',
        'Role-gated admin suite including automated 9:16 vehicle reel preview generation.',
      ],
      architecture: {
        interface: 'Next.js 14 App Router + Tailwind Inventory & EMI Tools',
        logic: 'Booking Slot Rules + WhatsApp Alert Dispatch + Admin Auth',
        infrastructure: 'Supabase PostgreSQL + Storage + Vercel',
      },
      libraries: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL'],
      liveUrl: 'https://carplanet.live',
      repoUrl: 'https://github.com/VanshdeepSi/Car-Planet',
      image: '/assets/projects/car-planet.png',
      featured: true,
      theme: { bg: '#101215', cardBg: '#101215', accent: '#E11D48', polarity: 'dark' },
    },
    {
      id: 'thapar-elc',
      index: '03',
      title: 'ELC TIET',
      tagline: 'Scroll-driven rocket progression & engineering studio showcase.',
      year: '2026',
      category: 'Interactive Web',
      role: 'Frontend Architect & Designer',
      summary:
        'Official homepage for the Experiential Learning Centre at TIET (established with the University of Waterloo), pairing scroll-driven rocket animations with a 60fps mathematical coordinate canvas.',
      challenge:
        'Present three hands-on maker studios, 240-seat engineering labs, and faculty leadership with clean industrial clarity instead of a generic university portal.',
      solution:
        'Designed an academic-industrial layout over a pointer-damped 60fps coordinate canvas, responsive mobile layouts, and an automated Playwright verification suite.',
      highlights: [
        'Scroll-driven rocket progression synced smoothly to page depth.',
        '60fps mathematical coordinate canvas with pointer inertia damping.',
        'Verified across desktop and mobile viewports via Playwright test scripts.',
      ],
      architecture: {
        interface: 'Scroll-Driven Engineering Showcase + Responsive Grid',
        logic: '60fps Canvas Coordinate Field + Pointer Damping Loop',
        infrastructure: 'Optimized Static Bundle + Playwright QA Suite',
      },
      libraries: ['JavaScript', 'Tailwind CSS', 'GSAP', 'Playwright', 'Vite'],
      liveUrl: 'https://elc.mlsctiet.com',
      repoUrl: 'https://github.com/VanshdeepSi/thapar-elc',
      image: '/assets/projects/thapar-elc.png',
      featured: true,
      theme: { bg: '#EFECE4', cardBg: '#F9F7F1', accent: '#1D4ED8', polarity: 'light' },
    },
    {
      id: 'bhurakshak',
      index: '04',
      title: 'BhuRakshak',
      tagline: 'Autonomous landslide early-warning & telemetry platform.',
      year: '2026',
      category: 'Applied ML & Telemetry',
      role: 'ML & Systems Architect',
      summary:
        'Smart India Hackathon 2026 geotechnical early-warning system combining hill-slope sensor streams and gridded rainfall radar with calibrated XGBoost risk inference and evacuation alerting.',
      challenge:
        'Conventional hazard maps update only every few years and miss acute rainfall-induced slope failures, where missed alerts carry severe human cost.',
      solution:
        'Built a FastAPI inference engine running calibrated XGBoost over 14 geotechnical vectors (pore pressure, slope tilt, soil moisture, rainfall radar) with automated webhook and email alert relays.',
      highlights: [
        'Sub-120ms inference latency with 87.8% recall, 86.4% F1, and 0.923 ROC-AUC.',
        '60-feature Northeast India dataset fusing Copernicus DEM, CHIRPS, IMERG, SMAP, and Sentinel-2.',
        'Automated multi-tier evacuation webhook, email alert dispatch, and endpoint checks.',
      ],
      architecture: {
        interface: 'React Command Map + Live Risk & Evacuation Telemetry',
        logic: 'Calibrated XGBoost (τ* = 0.470) + NumPy Feature Pipeline',
        infrastructure: 'FastAPI Cloud Service + Webhook & Email Relay',
      },
      libraries: ['Python', 'FastAPI', 'XGBoost', 'Scikit-Learn', 'React', 'TypeScript'],
      liveUrl: 'https://bhurakshak.vercel.app',
      repoUrl: 'https://github.com/VanshdeepSi/bhurakshak',
      image: '/assets/projects/bhurakshak.png',
      featured: true,
      theme: { bg: '#0C1614', cardBg: '#0C1614', accent: '#10B981', polarity: 'dark' },
    },
    {
      id: 'tata-steel-crack-detection',
      index: '05',
      title: 'Tata Steel Quality AI',
      tagline: 'Industrial steel surface crack detection with Grad-CAM.',
      year: '2026',
      category: 'Computer Vision',
      role: 'Computer Vision Engineer',
      summary:
        'Automated surface defect inspection system trained on the 1,800-image NEU-CLS hot-rolled steel benchmark for zero-miss crazing/crack detection and spatial Grad-CAM explainability.',
      challenge:
        'Conveyor steel inspection demands sub-20ms per-frame inference alongside zero missed surface micro-cracks across six visually similar metallurgical classes.',
      solution:
        'Audited datasets with SHA-256 deduplication, applied CLAHE contrast normalization, benchmarked a 617K-parameter Scratch CNN against cost-sensitive ResNet-18, and surfaced Grad-CAM heatmaps.',
      highlights: [
        'ResNet-18 achieved 99.0% 6-class accuracy and 100% binary crack recall.',
        'Custom 617K-parameter Scratch CNN achieved 95.2% accuracy at 17.9ms CPU latency.',
        'Grad-CAM saliency maps verifying model attention on physical fissures.',
      ],
      architecture: {
        interface: 'Grad-CAM Saliency Viewer + Evaluation Benchmark Suite',
        logic: 'CLAHE Contrast Normalization + ResNet-18 & Scratch CNN',
        infrastructure: 'PyTorch + OpenCV + Deduplicated NEU-CLS Pipeline',
      },
      libraries: ['Python', 'PyTorch', 'OpenCV', 'Scikit-Learn'],
      image: '/assets/projects/tata-steel-crack.png',
      featured: true,
      theme: { bg: '#111317', cardBg: '#111317', accent: '#F59E0B', polarity: 'dark' },
    },
    {
      id: 'areavibe',
      index: '06',
      title: 'AreaVibe',
      tagline: 'Real-time Delhi NCR neighborhood livability analyzer.',
      year: '2026',
      category: 'Geospatial Web',
      role: 'Full-Stack & Geospatial Developer',
      summary:
        'Spatial web application scoring livability across Delhi NCR neighborhoods by querying live OpenStreetMap geometry through the Overpass API.',
      challenge:
        'Neighborhood listings rely on subjective reviews instead of measurable proximity to transit, parks, arterial noise, and civic density.',
      solution:
        'Implemented a Next.js + Leaflet spatial scoring engine parsing live Overpass API nodes to compute Noise Risk, Air Quality proxies, and Event Density.',
      highlights: [
        'Live Overpass API spatial queries rendered on interactive Leaflet map layers.',
        'Transparent multi-factor scoring decomposing arterial noise and density.',
      ],
      architecture: {
        interface: 'Next.js + Interactive Leaflet Map & Score Breakdown',
        logic: 'Custom Spatial Heuristic Engine (Noise, Air, Density)',
        infrastructure: 'OpenStreetMap Overpass API + Vercel Hosting',
      },
      libraries: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
      liveUrl: 'https://area-vibe-ecru.vercel.app/',
      repoUrl: 'https://github.com/VanshdeepSi/AreaVibe',
      image: '/assets/projects/areavibe.png',
      featured: false,
      theme: { bg: '#0D1318', cardBg: '#141D24', accent: '#38BDF8', polarity: 'dark' },
    },
    {
      id: 'prism-web',
      index: '07',
      title: 'Prism Web',
      tagline: '60fps webcam hand-gesture WebGL fluid simulation.',
      year: '2026',
      category: 'Graphics & Interaction',
      role: 'Graphics & Interaction Developer',
      summary:
        'Real-time browser experience where hand tracking via webcam drives a 60fps WebGL fluid simulation, dual-hand beam topology, and dynamically clipped video filters.',
      challenge:
        'Raw hand landmarks jitter frame-to-frame, breaking immersion when coupled directly to real-time fluid advection and dynamic clipping masks.',
      solution:
        'Combined MediaPipe Vision hand tracking with temporal landmark smoothing, dual-hand beam geometry, and a custom 60fps WebGL Navier-Stokes solver.',
      highlights: [
        'Stabilized fingertip velocity vectors feeding real-time GPU fluid advection.',
        'Dynamic dual-hand beam topology with physics-driven particle emitters.',
      ],
      architecture: {
        interface: 'Live Webcam Feed + Clipped Filter Windows + Canvas 2D',
        logic: 'Landmark Stabilization + Velocity Extraction',
        infrastructure: 'WebGL Fluid Solver @ 60fps',
      },
      libraries: ['JavaScript', 'Three.js', 'OpenCV'],
      liveUrl: 'https://prism-web-xi.vercel.app/',
      repoUrl: 'https://github.com/VanshdeepSi/prism-web',
      image: '/assets/projects/prism-web.png',
      featured: false,
      theme: { bg: '#0A0B14', cardBg: '#121422', accent: '#A855F7', polarity: 'dark' },
    },
    {
      id: 'routemind',
      index: '08',
      title: 'RouteMind',
      tagline: 'XGBoost logistics delivery risk and delay predictor.',
      year: '2026',
      category: 'Applied Machine Learning',
      role: 'ML & Full-Stack Developer',
      summary:
        'Predictive logistics platform estimating shipment failure probability and regional delay cost exposure prior to dispatch using engineered corridor features.',
      challenge:
        'Logistics teams spot regional bottlenecks only after SLA misses rather than scoring dispatch risk upfront.',
      solution:
        'Trained an XGBoost classifier on historical fulfillment routes with engineered regional delay patterns, paired with a Next.js risk visualization console.',
      highlights: [
        'Regional corridor feature engineering capturing route-level delay variance.',
        'Interactive risk probability and estimated cost exposure console.',
      ],
      architecture: {
        interface: 'Next.js Risk Scoring Console & Cost Estimator',
        logic: 'XGBoost Classifier + Regional Feature Pipeline',
        infrastructure: 'Python Inference Backend + Render Cloud',
      },
      libraries: ['Python', 'XGBoost', 'Scikit-Learn', 'Next.js', 'React'],
      liveUrl: 'https://routemind-jnb7.onrender.com',
      repoUrl: 'https://github.com/VanshdeepSi/RouteMind',
      image: '/assets/projects/routemind.png',
      featured: false,
      theme: { bg: '#0A0E12', cardBg: '#11181F', accent: '#10B981', polarity: 'dark' },
    },
  ] satisfies PortfolioProject[],
  skillsAndLibraries: [
    // Frontend & Motion (8)
    {
      id: 'react',
      name: 'React',
      category: 'Frontend & Motion',
      iconKey: 'react',
      tier: 'core',
      usedInProjectIds: ['meridian', 'car-planet', 'bhurakshak', 'areavibe', 'routemind'],
    },
    {
      id: 'nextjs',
      name: 'Next.js',
      category: 'Frontend & Motion',
      iconKey: 'nextjs',
      tier: 'core',
      usedInProjectIds: ['car-planet', 'areavibe', 'routemind'],
    },
    {
      id: 'typescript',
      name: 'TypeScript',
      category: 'Frontend & Motion',
      iconKey: 'typescript',
      tier: 'core',
      usedInProjectIds: ['meridian', 'car-planet', 'bhurakshak', 'areavibe'],
    },
    {
      id: 'tailwind',
      name: 'Tailwind CSS',
      category: 'Frontend & Motion',
      iconKey: 'tailwind',
      tier: 'daily',
      usedInProjectIds: ['car-planet', 'thapar-elc', 'areavibe'],
    },
    {
      id: 'gsap',
      name: 'GSAP',
      category: 'Frontend & Motion',
      iconKey: 'gsap',
      tier: 'core',
      usedInProjectIds: ['meridian', 'thapar-elc'],
    },
    {
      id: 'threejs',
      name: 'Three.js',
      category: 'Frontend & Motion',
      iconKey: 'threejs',
      tier: 'core',
      usedInProjectIds: ['meridian', 'prism-web'],
    },
    {
      id: 'framer-motion',
      name: 'Framer Motion',
      category: 'Frontend & Motion',
      iconKey: 'framer',
      tier: 'daily',
      usedInProjectIds: ['car-planet', 'areavibe'],
    },
    {
      id: 'vite',
      name: 'Vite',
      category: 'Frontend & Motion',
      iconKey: 'vite',
      tier: 'daily',
      usedInProjectIds: ['meridian', 'thapar-elc'],
    },
    // Languages & Core (6)
    {
      id: 'cpp',
      name: 'C++',
      category: 'Languages & Core',
      iconKey: 'cpp',
      tier: 'core',
      usedInProjectIds: ['tata-steel-crack-detection'],
    },
    {
      id: 'python',
      name: 'Python',
      category: 'Languages & Core',
      iconKey: 'python',
      tier: 'core',
      usedInProjectIds: ['bhurakshak', 'tata-steel-crack-detection', 'routemind'],
    },
    {
      id: 'javascript',
      name: 'JavaScript',
      category: 'Languages & Core',
      iconKey: 'javascript',
      tier: 'daily',
      usedInProjectIds: ['thapar-elc', 'prism-web'],
    },
    {
      id: 'sql',
      name: 'SQL',
      category: 'Languages & Core',
      iconKey: 'sql',
      tier: 'daily',
      usedInProjectIds: ['car-planet'],
    },
    {
      id: 'nodejs',
      name: 'Node.js',
      category: 'Languages & Core',
      iconKey: 'nodejs',
      tier: 'daily',
      usedInProjectIds: ['car-planet'],
    },
    {
      id: 'fastapi',
      name: 'FastAPI',
      category: 'Languages & Core',
      iconKey: 'fastapi',
      tier: 'specialized',
      usedInProjectIds: ['bhurakshak'],
    },
    // AI & Applied ML (4)
    {
      id: 'pytorch',
      name: 'PyTorch',
      category: 'Applied AI',
      iconKey: 'pytorch',
      tier: 'core',
      usedInProjectIds: ['tata-steel-crack-detection'],
    },
    {
      id: 'sklearn',
      name: 'Scikit-Learn',
      category: 'Applied AI',
      iconKey: 'sklearn',
      tier: 'daily',
      usedInProjectIds: ['bhurakshak', 'tata-steel-crack-detection', 'routemind'],
    },
    {
      id: 'xgboost',
      name: 'XGBoost',
      category: 'Applied AI',
      iconKey: 'xgboost',
      tier: 'core',
      usedInProjectIds: ['bhurakshak', 'routemind'],
    },
    {
      id: 'opencv',
      name: 'OpenCV',
      category: 'Applied AI',
      iconKey: 'opencv',
      tier: 'specialized',
      usedInProjectIds: ['tata-steel-crack-detection', 'prism-web'],
    },
    // Cloud & Infra (6)
    {
      id: 'postgresql',
      name: 'PostgreSQL',
      category: 'Infrastructure',
      iconKey: 'postgres',
      tier: 'daily',
      usedInProjectIds: ['car-planet'],
    },
    {
      id: 'supabase',
      name: 'Supabase',
      category: 'Infrastructure',
      iconKey: 'supabase',
      tier: 'daily',
      usedInProjectIds: ['car-planet'],
    },
    {
      id: 'cloudflare',
      name: 'Cloudflare Workers',
      category: 'Infrastructure',
      iconKey: 'cloudflare',
      tier: 'specialized',
      usedInProjectIds: ['meridian'],
    },
    {
      id: 'git',
      name: 'Git',
      category: 'Infrastructure',
      iconKey: 'git',
      tier: 'daily',
      usedInProjectIds: ['meridian', 'car-planet', 'bhurakshak', 'thapar-elc'],
    },
    {
      id: 'docker',
      name: 'Docker',
      category: 'Infrastructure',
      iconKey: 'docker',
      tier: 'specialized',
      usedInProjectIds: ['bhurakshak', 'routemind'],
    },
    {
      id: 'playwright',
      name: 'Playwright',
      category: 'Infrastructure',
      iconKey: 'playwright',
      tier: 'daily',
      usedInProjectIds: ['thapar-elc', 'car-planet'],
    },
  ] satisfies SkillLibraryItem[],
  journey: [
    {
      id: 'tiet-enc',
      period: '2025 — 2029',
      kind: 'EDUCATION',
      title: 'B.E. Electronics & Computer Engineering (ENC ’29)',
      organization: 'Thapar Institute of Engineering & Technology (TIET)',
      location: 'Patiala, Punjab',
      detail:
        'Building a foundation across computer architecture, C++ data structures & algorithms, embedded systems, and applied machine learning.',
    },
    {
      id: 'meridian-build',
      period: '2026',
      kind: 'FLAGSHIP',
      title: 'Web & 3D Showcase Developer',
      organization: 'MERIDIAN — Interactive 3D Web Showcase',
      location: 'Patiala, IN',
      detail:
        'Built an interactive Three.js / WebGL 3D showcase spanning four explorable valley chapters (Origins, Grounds, Arena, Horizon) deployed on Cloudflare Workers.',
    },
    {
      id: 'carplanet-eng',
      period: '2026',
      kind: 'EXPERIENCE',
      title: 'Full-Stack Developer',
      organization: 'Car Planet',
      location: 'New Delhi, IN',
      detail:
        'Engineered the production dealership storefront (Next.js + Supabase PostgreSQL), live booking logic, WhatsApp alerts, and admin inventory tools.',
    },
    {
      id: 'project-seal',
      period: '2026',
      kind: 'EXPERIENCE',
      title: 'AI Evaluation Specialist',
      organization: 'Project Seal (Handshake Fellowship)',
      location: 'Remote',
      detail:
        'Evaluated frontier AI reasoning traces, edge-case code generation, and factual grounding against strict verification rubrics.',
    },
    {
      id: 'mlsc-tiet',
      period: 'AUG 2025 — PRESENT',
      kind: 'COMMUNITY',
      title: 'Technical Member',
      organization: 'Microsoft Learn Student Chapter (MLSC), TIET',
      location: 'Patiala, IN',
      detail:
        'Collaborating with campus engineers on full-stack software tooling, web experiences, and hands-on technical workshops.',
    },
  ] satisfies JourneyMilestone[],
};
