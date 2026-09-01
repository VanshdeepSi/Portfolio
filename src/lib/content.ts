import type {
  SiteMetadata,
  HeroContent,
  AboutContent,
  SkillPillar,
  SkillGroup,
  Project,
  ExperienceItem,
  ContactContent,
  FooterContent,
} from '@/types';

// ─────────────────────────────────────────────
// Site Metadata
// ─────────────────────────────────────────────

export const siteMetadata: SiteMetadata = {
  title: 'Vanshdeep Singh — Developer & Engineer',
  description:
    'Portfolio of Vanshdeep Singh — full-stack developer, ML practitioner, and ECE student at Thapar University.',
  url: '/* TODO: add your deployed URL (e.g. https://vanshdeep.dev) */',
  ogImage: '/og-image.png',
};

// ─────────────────────────────────────────────
// Hero
// ─────────────────────────────────────────────

export const heroContent: HeroContent = {
  name: 'Vanshdeep Singh',
  role: 'Electronics & Computer Engineering Student at Thapar University | ENC\'29',
  location: 'New Delhi, India',
  cta: {
    primary: { label: 'View my work', href: '#projects' },
    secondary: { label: 'Get in touch', href: '#contact' },
  },
};

// ─────────────────────────────────────────────
// About
// ─────────────────────────────────────────────

export const aboutContent: AboutContent = {
  bio: `I'm an Electronics and Computer Engineering undergrad at Thapar Institute (2025–2029) who'd rather build things than talk about building things. My interests cut across web development, machine learning, and app dev — with game development next on the list. I don't like staying in one lane; I'd rather understand how everything connects.

Right now, my work ranges from shipping full-stack web apps with Next.js and TypeScript to training ML models in Python. I'm actively grinding DSA in C++, and I'm part of the Microsoft Learn Student Chapter at Thapar.`,
};

// ─────────────────────────────────────────────
// Skills — Core Pillars (highlighted)
// ─────────────────────────────────────────────

export const skillPillars: SkillPillar[] = [
  {
    label: 'Full-Stack Web',
    tech: 'Next.js · React · TypeScript',
    detail: 'End-to-end web apps, from UI to database',
  },
  {
    label: 'AI & Machine Learning',
    tech: 'Python · XGBoost · Predictive Analytics',
    detail: 'Model training, data pipelines, risk prediction',
  },
  {
    label: 'Systems & DSA',
    tech: 'C · C++',
    detail: 'Data structures, algorithmic problem solving',
  },
];

// ─────────────────────────────────────────────
// Skills — Detailed Groups (expandable)
// ─────────────────────────────────────────────

export const skillGroups: SkillGroup[] = [
  {
    category: 'Languages',
    skills: ['C', 'C++', 'Python', 'TypeScript'],
  },
  {
    category: 'Web & Full-Stack',
    skills: ['Next.js', 'React', 'Tailwind CSS', 'REST APIs', 'Responsive Web Design'],
  },
  {
    category: 'Backend & Database',
    skills: ['Supabase', 'PostgreSQL'],
  },
  {
    category: 'AI, ML & Data',
    skills: [
      'Machine Learning',
      'Predictive Analytics',
      'XGBoost',
      'Model Training',
      'Data Modeling',
      'Jupyter',
    ],
  },
  {
    category: 'Geospatial',
    skills: ['Leaflet Maps', 'Overpass API'],
  },
  {
    category: 'Creative & Engineering Tools',
    skills: ['AutoCAD', 'SOLIDWORKS', 'Adobe Photoshop'],
  },
];

// ─────────────────────────────────────────────
// Projects
// ─────────────────────────────────────────────

export const projects: Project[] = [
  {
    title: 'Car Planet',
    subtitle: 'Premium Used Car Dealership Website',
    date: 'Jul 2026',
    description:
      'Full-stack website built from scratch for a real dealership. Features live inventory, EMI calculator, test drive booking with Monday blocking, real-time WhatsApp admin notifications, and an admin panel. Deployed on Vercel with a custom domain.',
    tech: ['Next.js 14', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL'],
    links: [
      { label: 'Live Site', url: 'https://carplanet.live' },
      { label: 'GitHub', url: 'https://github.com/VanshdeepSi/Car-Planet' },
    ],
  },
  {
    title: 'AreaVibe',
    subtitle: 'Real-time Neighborhood Livability Analyzer',
    date: 'Jul 2026',
    description:
      'Full-stack web app that dynamically evaluates livability across Delhi NCR. Uses a custom algorithm to calculate Noise Risk, Air Quality, and Event Density by parsing real-time geospatial data from OpenStreetMap and the Overpass API.',
    tech: ['Next.js', 'Tailwind CSS', 'Leaflet', 'Overpass API'],
    links: [
      { label: 'Live Demo', url: 'https://area-vibe-ecru.vercel.app/' },
      { label: 'GitHub', url: 'https://github.com/VanshdeepSi/AreaVibe' },
    ],
  },
  {
    title: 'Prism Web',
    subtitle: 'Hand-Gesture Fluid Simulation',
    date: 'Jul 2026',
    description:
      'Real-time browser experience where your hand movements drive a WebGL fluid simulation. Uses MediaPipe hand tracking via webcam to detect fingertips, draws structured beam topology between hands, applies dynamically-clipped filter regions on the live video feed, and generates physics-based sparkle particles — all at 60fps with stabilized tracking.',
    tech: ['JavaScript', 'WebGL', 'MediaPipe Vision', 'Canvas 2D', 'Fluid Dynamics'],
    links: [
      { label: 'Live Demo', url: 'https://prism-web-xi.vercel.app/' },
      { label: 'GitHub', url: 'https://github.com/VanshdeepSi/prism-web' },
    ],
  },
  {
    title: 'RouteMind',
    subtitle: 'AI-Powered Delivery Risk & Delay Prediction',
    date: 'Apr 2026',
    description:
      'End-to-end ML platform predicting delivery failures and regional delay risks for logistics companies. Trained an XGBoost model on historical data, engineered regional pattern features, and built a full-stack web app to visualize real-time risk scores and cost estimates.',
    tech: ['Python', 'Machine Learning', 'XGBoost', 'Next.js', 'Data Modeling'],
    links: [
      { label: 'Live Demo', url: 'https://routemind-jnb7.onrender.com' },
      { label: 'GitHub', url: 'https://github.com/VanshdeepSi/RouteMind' },
    ],
  },
];

// ─────────────────────────────────────────────
// Experience / Involvement
// ─────────────────────────────────────────────

export const experience: ExperienceItem[] = [
  {
    title: 'Member',
    org: 'Microsoft Learn Student Chapter (MLSC), Thapar Institute',
    period: 'Aug 2025 – Present',
  },
  {
    title: 'AI Evaluation Specialist',
    org: 'Project Seal — AI evaluation fellowship via Handshake',
    period: '',
  },
];

// ─────────────────────────────────────────────
// Interests
// ─────────────────────────────────────────────

export const interests: string =
  "When I'm not writing code or debugging late into the night, you'll probably find me staying active. I'm a passionate swimmer and enjoy playing football whenever I get the chance. I believe in maintaining a strong balance between focused technical work and physical health.";

// ─────────────────────────────────────────────
// Contact
// ─────────────────────────────────────────────

export const contactContent: ContactContent = {
  heading: "Let's build something together.",
  subtext:
    "I'm open to internships, freelance work, and interesting collaborations. If you have an idea or just want to say hi — reach out.",
  links: [
    {
      platform: 'Email',
      url: 'mailto:vanshdeepsb@gmail.com',
      label: 'vanshdeepsb@gmail.com',
    },
    {
      platform: 'GitHub',
      url: 'https://github.com/VanshdeepSi',
      label: 'github.com/VanshdeepSi',
    },
    {
      platform: 'LinkedIn',
      url: 'https://linkedin.com/in/vanshdeepsi',
      label: 'linkedin.com/in/vanshdeepsi',
    },
  ],
};

// ─────────────────────────────────────────────
// Footer
// ─────────────────────────────────────────────

export const footerContent: FooterContent = {
  text: '© 2026 Vanshdeep Singh',
  builtWith: 'Built with too much coffee and Next.js.',
};

// ─────────────────────────────────────────────
// Navigation
// ─────────────────────────────────────────────

export const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
] as const;
