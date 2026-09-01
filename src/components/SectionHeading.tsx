import { AnimateOnScroll } from './AnimateOnScroll';

interface SectionHeadingProps {
  children: string;
}

export function SectionHeading({ children }: SectionHeadingProps) {
  return (
    <AnimateOnScroll>
      <div className="mb-12 md:mb-16">
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-zinc-100">
          {children}
        </h2>
        <div className="mt-3 h-1 w-12 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]" aria-hidden="true" />
      </div>
    </AnimateOnScroll>
  );
}
