'use client';

import { motion } from 'framer-motion';
import type { Project } from '@/types';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const prefersReducedMotion = useReducedMotion();

  const card = (
    <div className="group h-full p-6 bg-zinc-900/40 backdrop-blur-sm rounded-xl border border-zinc-800 transition-all duration-300 ease-out hover:bg-zinc-900/80 hover:shadow-[0_8px_30px_rgba(0,0,0,0.5)] hover:border-emerald-500/30">
      <div className="flex items-baseline justify-between mb-3">
        <h3 className="text-lg font-semibold text-zinc-100 group-hover:text-emerald-400 transition-colors duration-200">
          {project.title}
        </h3>
        <span className="text-xs text-zinc-500 font-medium ml-3 shrink-0">
          {project.date}
        </span>
      </div>

      <p className="text-sm text-emerald-500/90 font-medium mb-3">{project.subtitle}</p>

      <p className="text-sm text-zinc-400 leading-relaxed mb-5">
        {project.description}
      </p>

      {/* Tech tags */}
      <div className="flex flex-wrap gap-1.5 mb-5">
        {project.tech.map((t) => (
          <span
            key={t}
            className="px-2 py-1 text-xs font-medium text-zinc-300 bg-zinc-800/50 rounded border border-zinc-700/30"
          >
            {t}
          </span>
        ))}
      </div>

      {/* Links */}
      {project.links.length > 0 && (
        <div className="flex items-center gap-4 pt-4 border-t border-zinc-800">
          {project.links.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 rounded"
            >
              {link.label} ↗
            </a>
          ))}
        </div>
      )}
    </div>
  );

  if (prefersReducedMotion) {
    return card;
  }

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
    >
      {card}
    </motion.div>
  );
}
