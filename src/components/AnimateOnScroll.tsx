'use client';

import { useRef, type ReactNode } from 'react';
import { motion, useInView } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface AnimateOnScrollProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** When true, staggers children by 80ms each */
  stagger?: boolean;
  as?: 'div' | 'section' | 'ul' | 'li';
}

const fadeUpVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

export function AnimateOnScroll({
  children,
  className,
  delay = 0,
  stagger = false,
  as = 'div',
}: AnimateOnScrollProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const prefersReducedMotion = useReducedMotion();

  const MotionComponent = motion[as] as typeof motion.div;

  if (prefersReducedMotion) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  if (stagger) {
    return (
      <MotionComponent
        ref={ref}
        className={className}
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
      >
        {children}
      </MotionComponent>
    );
  }

  return (
    <MotionComponent
      ref={ref}
      className={className}
      variants={fadeUpVariants}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      transition={{ duration: 0.3, ease: 'easeOut', delay }}
    >
      {children}
    </MotionComponent>
  );
}

// Child item variant — used inside stagger containers
import type { Variants } from 'framer-motion';

export const staggerChildVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
};
