'use client';

import { useRef, useState, useCallback, type ReactNode, type MouseEvent } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface MagneticButtonProps {
  children: ReactNode;
  href: string;
  className?: string;
}

export function MagneticButton({ children, href, className = '' }: MagneticButtonProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const prefersReducedMotion = useReducedMotion();

  const handleMouseMove = useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      if (prefersReducedMotion || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const deltaX = (e.clientX - centerX) * 0.15;
      const deltaY = (e.clientY - centerY) * 0.15;
      // Clamp to 8px max
      const clampedX = Math.max(-8, Math.min(8, deltaX));
      const clampedY = Math.max(-8, Math.min(8, deltaY));
      setTranslate({ x: clampedX, y: clampedY });
    },
    [prefersReducedMotion]
  );

  const handleMouseLeave = useCallback(() => {
    setTranslate({ x: 0, y: 0 });
  }, []);

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const element = document.querySelector(href);
      element?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <a
      ref={ref}
      href={href}
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-block transition-transform duration-150 ease-out ${className}`}
      style={{
        transform: `translate(${translate.x}px, ${translate.y}px)`,
      }}
    >
      {children}
    </a>
  );
}
