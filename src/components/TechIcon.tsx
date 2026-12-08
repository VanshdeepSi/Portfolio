export function TechIcon({ iconKey, className = 'w-4 h-4' }: { iconKey: string; className?: string }) {
  switch (iconKey) {
    case 'react':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
          <circle cx="12" cy="12" r="2" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="10" ry="4" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
        </svg>
      );
    case 'typescript':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <rect x="3" y="3" width="18" height="18" rx="1" />
          <path d="M7 11h5M9.5 11v7M14 14.2c0-1 .8-1.5 2-1.5s1.8.4 2 1M14 16.5c.2.8.9 1.3 2 1.3s2-.5 2-1.4c0-1.4-4-.9-4-2.5" />
        </svg>
      );
    case 'nextjs':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <circle cx="12" cy="12" r="9" />
          <path d="M9 16V8l9 11M15 8v5" />
        </svg>
      );
    case 'tailwind':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <path d="M6 10c1.5-3 4-4 6-2 1.5 1.5 2.5 2 4.5 1.5 1.2-.3 2-1 2.5-2-1.5 3-4 4-6 2-1.5-1.5-2.5-2-4.5-1.5-1.2.3-2 1-2.5 2Z" />
          <path d="M3 16c1.5-3 4-4 6-2 1.5 1.5 2.5 2 4.5 1.5 1.2-.3 2-1 2.5-2-1.5 3-4 4-6 2-1.5-1.5-2.5-2-4.5-1.5-1.2.3-2 1-2.5 2Z" />
        </svg>
      );
    case 'gsap':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <path d="M4 17C7 7 17 17 20 7" />
          <circle cx="4" cy="17" r="1.5" fill="currentColor" />
          <circle cx="20" cy="7" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'threejs':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
          <polygon points="12,3 21,19 3,19" />
          <polygon points="12,10 16.5,18 7.5,18" />
        </svg>
      );
    case 'framer':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <path d="M5 4h14v6H12L5 4ZM5 10h7l7 6H5v-6ZM5 16h7v5l-7-5Z" />
        </svg>
      );
    case 'vite':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <path d="M13 3L5 14h6l-1 7 9-12h-6l0-6Z" />
        </svg>
      );
    case 'cpp':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <polygon points="12,2 20,7 20,17 12,22 4,17 4,7" />
          <path d="M10.5 9.5a3 3 0 1 0 0 5M14 12h3M15.5 10.5v3" />
        </svg>
      );
    case 'python':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
          <path d="M12 3c-3 0-4 1.2-4 3v2h5v1H7c-2 0-3.5 1.3-3.5 3.5S5 16 7 16h2v-2.2c0-1.6 1.3-2.8 3-2.8h4c1.6 0 2.5-1 2.5-2.5V6c0-1.8-1.5-3-6.5-3Z" />
          <path d="M12 21c3 0 4-1.2 4-3v-2h-5v-1h6c2 0 3.5-1.3 3.5-3.5S19 8 17 8h-2v2.2c0 1.6-1.3 2.8-3 2.8H8c-1.6 0-2.5 1-2.5 2.5V18c0 1.8 1.5 3 6.5 3Z" />
        </svg>
      );
    case 'javascript':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <rect x="3" y="3" width="18" height="18" rx="1" />
          <path d="M10 10v6a2 2 0 0 1-3.5 1.3M14 15.8c.4.8 1.1 1.2 2.1 1.2 1.2 0 2-.6 2-1.6 0-1.1-.8-1.5-2.1-2-1.1-.4-1.8-.8-1.8-1.7 0-.9.8-1.5 1.9-1.5.9 0 1.5.3 1.9.9" />
        </svg>
      );
    case 'sql':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
          <ellipse cx="12" cy="6" rx="7" ry="2.8" />
          <path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" />
        </svg>
      );
    case 'sklearn':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <circle cx="9" cy="14" r="5" />
          <circle cx="15.5" cy="9.5" r="4" />
        </svg>
      );
    case 'docker':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
          <rect x="4" y="10" width="3" height="3" />
          <rect x="8" y="10" width="3" height="3" />
          <rect x="12" y="10" width="3" height="3" />
          <rect x="8" y="6.5" width="3" height="3" />
          <path d="M2 14.5h17.5c1.5 0 2.5-1 2.5-2.5-.8-.4-1.6-.4-2.2 0-.3 4.2-3.5 7-8.8 7-5.5 0-8.5-2-9-4.5Z" />
        </svg>
      );
    case 'nodejs':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <polygon points="12,2 20,6.5 20,17.5 12,22 4,17.5 4,6.5" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'postgres':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
          <ellipse cx="12" cy="6" rx="7" ry="3" />
          <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
          <path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
        </svg>
      );
    case 'fastapi':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <circle cx="12" cy="12" r="9" />
          <path d="M13 6l-5 7h4l-1 5 5-7h-4l1-5Z" />
        </svg>
      );
    case 'pytorch':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <path d="M12 3l-5.5 5.5a7 7 0 1 0 11 0" />
          <circle cx="15.5" cy="6.5" r="1.3" fill="currentColor" />
        </svg>
      );
    case 'xgboost':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <circle cx="12" cy="5" r="2" />
          <circle cx="6" cy="18" r="2" />
          <circle cx="18" cy="18" r="2" />
          <path d="M11 7L7 16M13 7l4 9M8 18h8" />
        </svg>
      );
    case 'opencv':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <circle cx="12" cy="7" r="3.2" />
          <circle cx="7" cy="16" r="3.2" />
          <circle cx="17" cy="16" r="3.2" />
        </svg>
      );
    case 'mediapipe':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
          <path d="M5 12h3l2-5 4 10 2-5h3" />
        </svg>
      );
    case 'playwright':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
          <path d="M4 5c0 8 2 14 7 14 2.5 0 4-2 4-5V5H4Z" />
          <path d="M13 7c4 0 7 2 7 7 0 3.5-2 6-5 6" />
        </svg>
      );
    case 'ffmpeg':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <path d="M4 6h5l-5 5h6l-6 6h5l9-9h-5l5-5" />
        </svg>
      );
    case 'supabase':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <path d="M13 3L5 14h7l-1 7 8-11h-7l1-7Z" />
        </svg>
      );
    case 'cloudflare':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
          <path d="M6 17h12a3.5 3.5 0 0 0 .5-7A5 5 0 0 0 9 8.5 4 4 0 0 0 6 17Z" />
        </svg>
      );
    case 'git':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <circle cx="7" cy="6" r="2" />
          <circle cx="7" cy="18" r="2" />
          <circle cx="17" cy="12" r="2" />
          <path d="M7 8v8M9 7l6 4" />
        </svg>
      );
    case 'turso':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <polygon points="12,3 20,7.5 12,12 4,7.5" />
          <path d="M4 12l8 4.5 8-4.5M4 16.5L12 21l8-4.5" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <path d="M12 3a8.8 8.8 0 0 0-7.6 13.2L3 21l4.9-1.3A8.8 8.8 0 1 0 12 3Z" />
          <path d="M9.5 9.5c.3 1.8 2.2 3.7 4 4l1.2-1.2 1.8.8v1.5c0 .7-.8 1.2-1.7 1.1a7.4 7.4 0 0 1-6.5-6.5c-.1-.9.4-1.7 1.1-1.7h1.5l.8 1.8-1.2 1.2Z" />
        </svg>
      );
    case 'leaflet':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <path d="M19 4C11.5 4 6 9 6 16.5c0 1.2.2 2.3.5 3.5 1.2.3 2.3.5 3.5.5C17.5 20.5 20 13 19 4Z" />
          <path d="M6.5 19.5 15 10" />
        </svg>
      );
    case 'lenis':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <path d="M3 15c3.5 0 4.5-6 9-6s5.5 6 9 6" />
          <circle cx="12" cy="9" r="1.5" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
          <rect x="4" y="4" width="16" height="16" />
          <path d="M4 12h16M12 4v16" />
        </svg>
      );
  }
}
