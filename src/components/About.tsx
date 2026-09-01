import { aboutContent } from '@/lib/content';
import { SectionHeading } from './SectionHeading';
import { AnimateOnScroll } from './AnimateOnScroll';

export function About() {
  return (
    <section id="about" className="px-6 py-20 md:py-28">
      <div className="mx-auto max-w-5xl">
        <SectionHeading>About</SectionHeading>
        <AnimateOnScroll delay={0.1}>
          <div className="max-w-2xl">
            {aboutContent.bio.split('\n\n').map((paragraph, i) => (
              <p
                key={i}
                className="text-stone-600 text-base md:text-lg leading-relaxed mb-6 last:mb-0"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
