'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { heroContent } from '@/lib/content';
import { MagneticButton } from './MagneticButton';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const handleScrollClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const element = document.querySelector(href);
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  const content = (
    <div className="text-left max-w-2xl">
      <p className="text-stone-400 text-sm font-medium tracking-wide uppercase mb-6">
        {heroContent.location}
      </p>
      <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight text-stone-900 mb-6">
        {heroContent.name}
      </h1>
      <p className="text-lg md:text-xl text-stone-500 leading-relaxed max-w-lg mb-10">
        {heroContent.role}
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <MagneticButton
          href={heroContent.cta.primary.href}
          className="px-6 py-3 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          {heroContent.cta.primary.label}
        </MagneticButton>
        <a
          href={heroContent.cta.secondary.href}
          onClick={(e) => handleScrollClick(e, heroContent.cta.secondary.href)}
          className="px-6 py-3 text-sm font-medium text-stone-600 border border-stone-300 rounded-lg hover:border-stone-400 hover:text-stone-900 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          {heroContent.cta.secondary.label}
        </a>
      </div>
    </div>
  );

  return (
    <section
      ref={ref}
      className="relative min-h-[100svh] flex items-center px-6"
      aria-label="Introduction"
    >
      <div className="mx-auto max-w-5xl w-full pt-24 pb-16">
        {prefersReducedMotion ? (
          content
        ) : (
          <motion.div style={{ y, opacity }}>{content}</motion.div>
        )}
      </div>
    </section>
  );
}
