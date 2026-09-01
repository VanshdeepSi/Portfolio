import Image from 'next/image';
import { aboutContent } from '@/lib/content';
import { SectionHeading } from './SectionHeading';
import { AnimateOnScroll } from './AnimateOnScroll';

export function About() {
  return (
    <section id="about" className="px-6 py-20 md:py-28">
      <div className="mx-auto max-w-5xl">
        <SectionHeading>About</SectionHeading>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <AnimateOnScroll delay={0.1}>
              <div className="max-w-2xl">
                {aboutContent.bio.split('\n\n').map((paragraph, i) => (
                  <p
                    key={i}
                    className="text-zinc-400 text-base md:text-lg leading-relaxed mb-6 last:mb-0"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </AnimateOnScroll>
          </div>
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <AnimateOnScroll delay={0.2}>
              <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl group bg-zinc-900">
                <Image
                  src="/profile.png"
                  alt="Vanshdeep Singh"
                  fill
                  className="object-cover transition-all duration-500 scale-100 group-hover:scale-105"
                  sizes="(max-width: 768px) 256px, 320px"
                />
              </div>
            </AnimateOnScroll>
          </div>
        </div>
      </div>
    </section>
  );
}
