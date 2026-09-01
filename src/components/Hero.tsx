'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';
import { heroContent } from '@/lib/content';
import { MagneticButton } from './MagneticButton';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Scroll animations
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const scrollY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  // Cursor Reactivity
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5; // -0.5 to 0.5
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const smoothX = useSpring(mouseX, { damping: 30, stiffness: 200, mass: 0.5 });
  const smoothY = useSpring(mouseY, { damping: 30, stiffness: 200, mass: 0.5 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [30, -30]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-30, 30]);

  const orb1X = useTransform(smoothX, [-0.5, 0.5], [-80, 80]);
  const orb1Y = useTransform(smoothY, [-0.5, 0.5], [-80, 80]);
  const orb2X = useTransform(smoothX, [-0.5, 0.5], [80, -80]);
  const orb2Y = useTransform(smoothY, [-0.5, 0.5], [80, -80]);

  const handleScrollClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const element = document.querySelector(href);
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  const content = (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">
      {/* Left Text Content */}
      <div className="text-left max-w-2xl">
        <p className="text-zinc-500 text-sm font-medium tracking-wide uppercase mb-6">
          {heroContent.location}
        </p>
        <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight text-zinc-50 mb-6">
          {heroContent.name}
        </h1>
        <p className="text-lg md:text-xl text-zinc-400 leading-relaxed max-w-lg mb-10">
          {heroContent.role}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <MagneticButton
            href={heroContent.cta.primary.href}
            className="px-6 py-3 bg-emerald-500 text-zinc-950 text-sm font-bold rounded-lg hover:bg-emerald-400 hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
          >
            {heroContent.cta.primary.label}
          </MagneticButton>
          <a
            href={heroContent.cta.secondary.href}
            onClick={(e) => handleScrollClick(e, heroContent.cta.secondary.href)}
            className="px-6 py-3 text-sm font-medium text-zinc-300 border border-zinc-700 rounded-lg hover:border-zinc-500 hover:text-zinc-50 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
          >
            {heroContent.cta.secondary.label}
          </a>
        </div>
      </div>

      {/* Right Visual Element (Hidden on small screens) */}
      <div className="relative hidden lg:flex items-center justify-center w-full h-[400px]" style={{ perspective: 1200 }}>
        {/* Background glowing orbs */}
        <motion.div
          animate={prefersReducedMotion ? {} : {
            scale: [1, 1.1, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ x: orb1X, y: orb1Y }}
          className="absolute w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl -top-10 -right-10"
        />
        <motion.div
          animate={prefersReducedMotion ? {} : {
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.3, 0.1],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          style={{ x: orb2X, y: orb2Y }}
          className="absolute w-72 h-72 bg-teal-500/20 rounded-full blur-3xl bottom-0 left-0"
        />

        {/* Floating Glass Card */}
        <motion.div
          animate={prefersReducedMotion ? {} : { y: [-10, 10, -10] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="relative z-10 w-full max-w-sm"
        >
          <motion.div
            style={{ rotateX, rotateY }}
            className="w-full h-full p-6 bg-zinc-900/60 backdrop-blur-md rounded-2xl border border-zinc-800 shadow-2xl"
          >
            <div className="flex items-center gap-2 mb-6 border-b border-zinc-800/80 pb-4">
              <div className="w-3 h-3 rounded-full bg-zinc-700" />
              <div className="w-3 h-3 rounded-full bg-zinc-700" />
              <div className="w-3 h-3 rounded-full bg-zinc-700" />
            </div>
            <div className="space-y-3 font-mono text-xs sm:text-sm text-zinc-400">
              <p><span className="text-emerald-400">const</span> <span className="text-zinc-100">developer</span> = {'{'}</p>
              <p className="pl-4">name: <span className="text-emerald-300">&apos;Vanshdeep Singh&apos;</span>,</p>
              <p className="pl-4">role: <span className="text-emerald-300">&apos;Software Engineer&apos;</span>,</p>
              <p className="pl-4">skills: [<span className="text-emerald-300">&apos;React&apos;</span>, <span className="text-emerald-300">&apos;Next.js&apos;</span>, <span className="text-emerald-300">&apos;TypeScript&apos;</span>],</p>
              <p className="pl-4">passion: <span className="text-emerald-300">&apos;Building cool things&apos;</span></p>
              <p>{'};'}</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );

  return (
    <section
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-[100svh] flex items-center px-6 overflow-hidden"
      aria-label="Introduction"
    >
      <div className="mx-auto max-w-6xl w-full pt-24 pb-16">
        {prefersReducedMotion ? (
          content
        ) : (
          <motion.div style={{ y: scrollY, opacity }}>{content}</motion.div>
        )}
      </div>
    </section>
  );
}
