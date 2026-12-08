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
  shortTitle?: string;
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
      id: 'thapar-elc',
      index: '01',
      title: 'ELC TIET',
      tagline: 'Official homepage and institutional web portal for Thapar’s Experiential Learning Centre.',
      year: '2026',
      category: 'Institutional Web & Portal',
      role: 'Full-Stack Web Architect',
      summary:
        'Redesigned the official homepage and student/faculty portal for TIET’s Experiential Learning Centre, pairing responsive hardware-studio storytelling with edge delivery on Cloudflare Workers and Turso.',
      challenge:
        'The previous site broke across mobile viewports, suffered from scroll jank and heavy unoptimized assets, and lacked structured student/faculty project workflows and social/search metadata.',
      solution:
        'Rebuilt the homepage and multi-route portal in React and TypeScript over Cloudflare Workers and Turso, smoothed canvas and scroll choreography with GSAP, preloaded fonts, added responsive imagery and Open Graph/canonical tags, and locked regressions with Playwright checks.',
      highlights: [
        'Redesigned the official homepage and student/faculty portal across three campus maker studios.',
        'Fixed mobile layout breaks across routes and smoothed scroll and interactive canvas performance.',
        'Shipped responsive imagery, preloaded fonts, Open Graph/canonical SEO metadata, and Playwright accessibility checks.',
      ],
      architecture: {
        interface: 'React + TypeScript Multi-Route Portal + Interactive Canvas',
        logic: 'GSAP Scroll Choreography + Playwright Accessibility Suite',
        infrastructure: 'Cloudflare Workers Edge + Turso SQLite + Tailwind CSS',
      },
      libraries: ['React', 'TypeScript', 'Cloudflare Workers', 'Turso', 'Tailwind CSS', 'GSAP'],
      liveUrl: 'https://elc.mlsctiet.com',
      repoUrl: 'https://github.com/VanshdeepSi/thapar-elc',
      image: '/assets/projects/thapar-elc.png',
      featured: true,
      theme: { bg: '#EFECE4', cardBg: '#F9F7F1', accent: '#1D4ED8', polarity: 'light' },
    },
    {
      id: 'car-planet',
      index: '02',
      title: 'Car Planet',
      tagline: 'Commercial automotive dealership platform, lead funnels, and custom inventory CMS.',
      year: '2026',
      category: 'Full-Stack Product',
      role: 'Full-Stack Developer',
      summary:
        'Live commercial dealership storefront at carplanet.live covering vehicle inventory, detail pages, EMI calculators, insurance, and inquiries, paired with a passcode-protected admin CMS and automated WhatsApp dealer alerts.',
      challenge:
        'Replace scattered buyer chats and manual photo updates with a fast commercial storefront enforcing showroom test-drive rules, direct lead capture, and clean media management.',
      solution:
        'Built a Next.js + TypeScript web application backed by Supabase PostgreSQL and Storage, wiring test-drive booking and sell-your-car forms to instant WhatsApp alerts plus an admin CMS with photo uploads and automatic asset cleanup.',
      highlights: [
        'Live dealership platform covering inventory, vehicle detail pages, EMI calculators, insurance, and inquiries.',
        'Test-drive booking and sell-your-car lead forms wired to Supabase PostgreSQL with instant WhatsApp dealer alerts.',
        'Passcode-protected admin panel with Supabase Storage photo uploads and automatic orphan-asset cleanup.',
      ],
      architecture: {
        interface: 'Next.js Storefront + Inventory, Detail Pages & EMI Calculators',
        logic: 'Booking & Sell-Car Lead Funnels + WhatsApp API Alert Dispatch',
        infrastructure: 'Supabase PostgreSQL + Storage Cleanup + Tailwind CSS + GSAP',
      },
      libraries: ['Next.js', 'TypeScript', 'Tailwind CSS', 'GSAP', 'Supabase', 'WhatsApp API'],
      liveUrl: 'https://carplanet.live',
      repoUrl: 'https://github.com/VanshdeepSi/Car-Planet',
      image: '/assets/projects/car-planet.png',
      featured: true,
      theme: { bg: '#101215', cardBg: '#101215', accent: '#E11D48', polarity: 'dark' },
    },
    {
      id: 'the-mentalist',
      index: '03',
      title: 'The Mentalist: Digital Deception',
      shortTitle: 'The Mentalist',
      tagline: 'Interactive event microsite and live participant terminal built for GENE at Saturnalia’51.',
      year: '2026',
      category: 'Event Microsite & Portal',
      role: 'Full-Stack & Motion Developer',
      summary:
        'Investigative event landing experience and live participant terminal built for GENE Society at Saturnalia’51, pairing staged GSAP and Framer Motion choreography with JWT-cookie protected handler announcement controls.',
      challenge:
        'Keep dozens of investigative squads synchronized across live competition rounds while maintaining predictable client state, fast mobile load times, and strict organizer access separation.',
      solution:
        'Engineered a Next.js + TypeScript microsite with custom GSAP and Framer Motion sequences, JWT-cookie protected organizer announcement endpoints, predictable terminal state handling, and social share SEO metadata.',
      highlights: [
        'Event landing experience and live participant terminal built for GENE at Saturnalia’51.',
        'Custom motion choreography paired with JWT-cookie protected organizer announcement controls.',
        'Predictable round state handling and social share Open Graph SEO metadata.',
      ],
      architecture: {
        interface: 'Next.js Landing Stage + Live Participant Investigation Terminal',
        logic: 'JWT-Cookie Handler Auth + Predictable Client State Sync',
        infrastructure: 'Vercel Edge Delivery + GSAP & Framer Motion',
      },
      libraries: ['Next.js', 'TypeScript', 'Tailwind CSS', 'GSAP', 'Framer Motion'],
      liveUrl: 'https://gene-delta.vercel.app/',
      image: '/assets/projects/the-mentalist.png',
      featured: true,
      theme: { bg: '#090D12', cardBg: '#0E141C', accent: '#38BDF8', polarity: 'dark' },
    },
    {
      id: 'meridian',
      index: '04',
      title: 'MERIDIAN',
      tagline: 'Interactive 3D live sports hub, tournament bracket builder, and real-time stadium scoreboard.',
      year: '2026',
      category: 'Interactive 3D Web & Live Proxy',
      role: '3D Web & Edge Engineer',
      summary:
        'Four-zone scroll-driven 3D sports platform powered by a Cloudflare Worker live sports proxy, syncing Football, Cricket, and Basketball scores onto 3D stadium LED ribbons alongside a URL-encoded bracket builder and rules atlas.',
      challenge:
        'Combine continuous Three.js camera flights and LED texture updates with real live sports feeds, zero-backend shareable brackets, and clean frameless editorial controls.',
      solution:
        'Paired Three.js and Lenis scroll choreography with a Cloudflare Worker live sports proxy, built a URL-encoded tournament bracket builder with PNG export, added an interactive rules and field-dimensions atlas, and designed matchday pick cards without boxed clutter.',
      highlights: [
        '4-zone scroll-driven 3D valley and stadium synced via a Cloudflare Worker live sports proxy.',
        'Real Football, Cricket, and Basketball scores rendered live on 3D stadium LED ribbons.',
        'Shareable URL-encoded tournament bracket builder with PNG export, interactive rules atlas, and matchday pick cards.',
      ],
      architecture: {
        interface: 'Three.js 4-Zone Valley + Frameless Editorial HUD & Rules Atlas',
        logic: 'Lenis Scroll Choreography + URL-Encoded Bracket Builder & PNG Export',
        infrastructure: 'Cloudflare Workers Live Sports Proxy + React + TypeScript',
      },
      libraries: ['React', 'TypeScript', 'Three.js', 'Cloudflare Workers', 'Lenis'],
      liveUrl: 'https://meridian.vanshdeepsb.workers.dev',
      image: '/assets/projects/meridian.png',
      featured: true,
      theme: { bg: '#161310', cardBg: '#161310', accent: '#D4A359', polarity: 'dark' },
    },
    {
      id: 'bhurakshak',
      index: '05',
      title: 'BhuRakshak',
      tagline: 'Multi-view landslide early-warning dashboard combining live telemetry, district alerts, and ML risk scoring.',
      year: '2026',
      category: 'Applied ML & Telemetry',
      role: 'ML & Systems Architect',
      summary:
        'Multi-view geotechnical early-warning dashboard combining live hill-slope sensor telemetry, gridded rainfall radar, district evacuation alerts, and calibrated XGBoost risk scoring.',
      challenge:
        'Static regional hazard maps lag months behind acute monsoon rainfall triggers, leaving steep hilly corridors without live slope-level scoring or actionable district alerts.',
      solution:
        'Paired a React + TypeScript + Leaflet operational command dashboard with a FastAPI service running calibrated XGBoost inference across slope tilt, pore pressure, moisture, and rainfall vectors.',
      highlights: [
        'Sub-120ms FastAPI + XGBoost risk scoring achieving 87.8% recall, 86.4% F1, and 0.923 ROC-AUC.',
        'Interactive Leaflet risk mapping, multi-view district telemetry, and automated webhook/email evacuation alerts.',
        '60-feature Northeast India training dataset fusing Copernicus DEM, CHIRPS, IMERG, SMAP, and Sentinel-2.',
      ],
      architecture: {
        interface: 'React + Leaflet Multi-View Telemetry & District Alert Map',
        logic: 'Calibrated XGBoost (τ* = 0.470) + NumPy Feature Pipeline',
        infrastructure: 'FastAPI Cloud Inference Service + Automated Alert Relays',
      },
      libraries: ['React', 'TypeScript', 'Leaflet', 'FastAPI', 'XGBoost'],
      liveUrl: 'https://bhurakshak-black.vercel.app/',
      repoUrl: 'https://github.com/VanshdeepSi/bhurakshak',
      image: '/assets/projects/bhurakshak.png',
      featured: true,
      theme: { bg: '#0C1614', cardBg: '#0C1614', accent: '#10B981', polarity: 'dark' },
    },
    {
      id: 'tata-steel-crack-detection',
      index: '06',
      title: 'Tata Steel Quality AI',
      tagline: 'Industrial surface crack-detection computer vision pipeline for steel quality inspection.',
      year: '2026',
      category: 'Computer Vision',
      role: 'Computer Vision Engineer',
      summary:
        'Industrial surface crack-detection pipeline trained on the 1,800-image NEU-CLS hot-rolled steel benchmark for high-recall defect screening and Grad-CAM fissure localization.',
      challenge:
        'Conveyor steel inspection demands sub-20ms inference alongside near-zero missed surface cracks across six visually close metallurgical defect classes.',
      solution:
        'Cleaned the dataset via SHA-256 deduplication, applied CLAHE contrast normalization, benchmarked a 617K-parameter custom CNN against cost-sensitive ResNet-18, and surfaced spatial Grad-CAM overlays.',
      highlights: [
        'ResNet-18 reached 99.0% 6-class accuracy and 100% binary crack recall on held-out test splits.',
        'Custom 617K-parameter Scratch CNN reached 95.2% accuracy at 17.9ms CPU latency per frame.',
        'Grad-CAM saliency verification confirming attention aligns with physical surface fissures.',
      ],
      architecture: {
        interface: 'Grad-CAM Saliency Inspector + Class-Wise Evaluation Report',
        logic: 'CLAHE Preprocessing + Cost-Sensitive ResNet-18 & 617K CNN',
        infrastructure: 'Python + PyTorch + OpenCV + SHA-256 Deduplicated Dataset',
      },
      libraries: ['Python', 'Computer Vision', 'Machine Learning', 'PyTorch', 'OpenCV'],
      image: '/assets/projects/tata-steel-crack.png',
      featured: true,
      theme: { bg: '#111317', cardBg: '#111317', accent: '#F59E0B', polarity: 'dark' },
    },
    {
      id: 'areavibe',
      index: '07',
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
      libraries: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Leaflet'],
      liveUrl: 'https://area-vibe-ecru.vercel.app/',
      repoUrl: 'https://github.com/VanshdeepSi/AreaVibe',
      image: '/assets/projects/areavibe.png',
      featured: false,
      theme: { bg: '#0D1318', cardBg: '#141D24', accent: '#38BDF8', polarity: 'dark' },
    },
    {
      id: 'prism-web',
      index: '08',
      title: 'Prism Web',
      tagline: '60fps webcam hand-gesture WebGL fluid simulation.',
      year: '2026',
      category: 'Graphics & Interaction',
      role: 'Graphics & Interaction Developer',
      summary:
        'Real-time browser experience where hand tracking via webcam drives a 60fps WebGL fluid simulation, dual-hand beam topology, and live-clipped video filters.',
      challenge:
        'Raw hand landmarks jitter frame-to-frame, breaking immersion when coupled directly to real-time fluid advection and live clipping masks.',
      solution:
        'Combined MediaPipe Vision hand tracking with temporal landmark smoothing, dual-hand beam geometry, and a custom 60fps WebGL Navier-Stokes solver.',
      highlights: [
        'Stabilized fingertip velocity vectors feeding real-time GPU fluid advection.',
        'Real-time dual-hand beam topology with physics-driven particle emitters.',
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
      index: '09',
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
      usedInProjectIds: ['thapar-elc', 'meridian', 'bhurakshak', 'areavibe', 'routemind'],
    },
    {
      id: 'nextjs',
      name: 'Next.js',
      category: 'Frontend & Motion',
      iconKey: 'nextjs',
      tier: 'core',
      usedInProjectIds: ['car-planet', 'the-mentalist', 'areavibe', 'routemind'],
    },
    {
      id: 'typescript',
      name: 'TypeScript',
      category: 'Frontend & Motion',
      iconKey: 'typescript',
      tier: 'core',
      usedInProjectIds: ['thapar-elc', 'car-planet', 'the-mentalist', 'meridian', 'bhurakshak', 'areavibe'],
    },
    {
      id: 'tailwind',
      name: 'Tailwind CSS',
      category: 'Frontend & Motion',
      iconKey: 'tailwind',
      tier: 'daily',
      usedInProjectIds: ['thapar-elc', 'car-planet', 'the-mentalist', 'areavibe'],
    },
    {
      id: 'gsap',
      name: 'GSAP',
      category: 'Frontend & Motion',
      iconKey: 'gsap',
      tier: 'core',
      usedInProjectIds: ['thapar-elc', 'car-planet', 'the-mentalist'],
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
      usedInProjectIds: ['the-mentalist'],
    },
    {
      id: 'lenis',
      name: 'Lenis',
      category: 'Frontend & Motion',
      iconKey: 'lenis',
      tier: 'daily',
      usedInProjectIds: ['meridian'],
    },
    // Languages & Core (5)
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
      id: 'fastapi',
      name: 'FastAPI',
      category: 'Languages & Core',
      iconKey: 'fastapi',
      tier: 'specialized',
      usedInProjectIds: ['bhurakshak'],
    },
    {
      id: 'leaflet',
      name: 'Leaflet',
      category: 'Languages & Core',
      iconKey: 'leaflet',
      tier: 'daily',
      usedInProjectIds: ['bhurakshak', 'areavibe'],
    },
    {
      id: 'sql',
      name: 'SQL',
      category: 'Languages & Core',
      iconKey: 'sql',
      tier: 'daily',
      usedInProjectIds: ['thapar-elc', 'car-planet'],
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
      id: 'cloudflare',
      name: 'Cloudflare Workers',
      category: 'Infrastructure',
      iconKey: 'cloudflare',
      tier: 'core',
      usedInProjectIds: ['thapar-elc', 'meridian'],
    },
    {
      id: 'turso',
      name: 'Turso',
      category: 'Infrastructure',
      iconKey: 'turso',
      tier: 'daily',
      usedInProjectIds: ['thapar-elc'],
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
      id: 'whatsapp',
      name: 'WhatsApp API',
      category: 'Infrastructure',
      iconKey: 'whatsapp',
      tier: 'specialized',
      usedInProjectIds: ['car-planet'],
    },
    {
      id: 'playwright',
      name: 'Playwright',
      category: 'Infrastructure',
      iconKey: 'playwright',
      tier: 'daily',
      usedInProjectIds: ['thapar-elc'],
    },
    {
      id: 'git',
      name: 'Git',
      category: 'Infrastructure',
      iconKey: 'git',
      tier: 'daily',
      usedInProjectIds: ['thapar-elc', 'car-planet', 'the-mentalist', 'meridian', 'bhurakshak'],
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
      title: '3D Web & Edge Developer',
      organization: 'MERIDIAN — 3D Live Sports Hub',
      location: 'Patiala, IN',
      detail:
        'Built a 4-zone scroll-driven Three.js sports platform powered by a Cloudflare Worker live sports proxy, URL-encoded bracket builder, and rules atlas.',
    },
    {
      id: 'carplanet-eng',
      period: '2026',
      kind: 'EXPERIENCE',
      title: 'Full-Stack Developer',
      organization: 'Car Planet',
      location: 'New Delhi, IN',
      detail:
        'Engineered the production dealership platform (Next.js + Supabase PostgreSQL), EMI tools, test-drive and sell-car funnels, WhatsApp alerts, and custom inventory CMS.',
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
