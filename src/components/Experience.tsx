import { experience, interests } from '@/lib/content';
import { SectionHeading } from './SectionHeading';
import { AnimateOnScroll } from './AnimateOnScroll';

export function Experience() {
  return (
    <section id="experience" className="px-6 py-20 md:py-28 bg-zinc-900/50">
      <div className="mx-auto max-w-5xl">
        <SectionHeading>Experience & Involvement</SectionHeading>

        <div className="max-w-2xl">
          {/* Experience items */}
          <AnimateOnScroll delay={0.1}>
            <ul className="space-y-6 mb-14">
              {experience.map((item, i) => (
                <li key={i} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                  <div className="flex-1">
                    <p className="text-base font-medium text-zinc-100">
                      {item.title}
                    </p>
                    <p className="text-sm text-zinc-400 mt-0.5">{item.org}</p>
                  </div>
                  {item.period && (
                    <span className="text-xs text-zinc-500 font-medium shrink-0">
                      {item.period}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </AnimateOnScroll>

          {/* Interests */}
          <AnimateOnScroll delay={0.2}>
            <div>
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-3">
                Beyond code
              </p>
              <p className="text-zinc-400 text-base leading-relaxed">{interests}</p>
            </div>
          </AnimateOnScroll>
        </div>
      </div>
    </section>
  );
}
