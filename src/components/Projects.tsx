'use client';

import { motion } from 'framer-motion';
import { projects } from '@/lib/content';
import { SectionHeading } from './SectionHeading';
import { AnimateOnScroll, staggerChildVariants } from './AnimateOnScroll';
import { ProjectCard } from './ProjectCard';

export function Projects() {
  return (
    <section id="projects" className="px-6 py-20 md:py-28">
      <div className="mx-auto max-w-5xl">
        <SectionHeading>Projects</SectionHeading>

        <AnimateOnScroll stagger className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((project) => (
            <motion.div key={project.title} variants={staggerChildVariants}>
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </AnimateOnScroll>
      </div>
    </section>
  );
}
