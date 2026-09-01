'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { skillPillars, skillGroups } from '@/lib/content';
import { SectionHeading } from './SectionHeading';
import { AnimateOnScroll, staggerChildVariants } from './AnimateOnScroll';
import { SkillAccordion } from './SkillAccordion';

export function Skills() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const handleToggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="skills" className="px-6 py-20 md:py-28 bg-zinc-900/50">
      <div className="mx-auto max-w-5xl">
        <SectionHeading>Skills</SectionHeading>

        {/* Core Pillars */}
        <AnimateOnScroll stagger className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          {skillPillars.map((pillar) => (
            <motion.div
              key={pillar.label}
              variants={staggerChildVariants}
              className="p-6 bg-zinc-950/50 backdrop-blur-sm rounded-xl border border-zinc-800 shadow-sm"
            >
              <h3 className="text-base font-semibold text-zinc-100 mb-1">
                {pillar.label}
              </h3>
              <p className="text-sm text-emerald-400 font-medium mb-2">{pillar.tech}</p>
              <p className="text-sm text-zinc-400">{pillar.detail}</p>
            </motion.div>
          ))}
        </AnimateOnScroll>

        {/* Detailed Groups — Accordion */}
        <AnimateOnScroll delay={0.2}>
          <div className="max-w-xl">
            <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-4">
              Full breakdown
            </p>
            <div className="border-t border-zinc-800">
              {skillGroups.map((group, index) => (
                <SkillAccordion
                  key={group.category}
                  group={group}
                  isOpen={openIndex === index}
                  onToggle={() => handleToggle(index)}
                />
              ))}
            </div>
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
