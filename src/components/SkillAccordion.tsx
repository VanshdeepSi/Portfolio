'use client';

import { motion, AnimatePresence } from 'framer-motion';
import type { SkillGroup } from '@/types';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface SkillAccordionProps {
  group: SkillGroup;
  isOpen: boolean;
  onToggle: () => void;
}

export function SkillAccordion({ group, isOpen, onToggle }: SkillAccordionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="border-b border-zinc-800 last:border-b-0">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between py-4 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 rounded"
        aria-expanded={isOpen}
      >
        <span className="text-sm font-medium text-zinc-300 group-hover:text-zinc-50 transition-colors">
          {group.category}
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`text-zinc-500 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        >
          <path d="M4 6l4 4 4-4" />
        </svg>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="pb-4 flex flex-wrap gap-2">
              {group.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-800/50 rounded-md border border-zinc-700/50"
                >
                  {skill}
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
