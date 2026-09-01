import { AnimateOnScroll } from './AnimateOnScroll';

interface SectionHeadingProps {
  children: string;
}

export function SectionHeading({ children }: SectionHeadingProps) {
  return (
    <AnimateOnScroll>
      <div className="mb-12 md:mb-16">
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-stone-900">
          {children}
        </h2>
        <div className="mt-3 h-px w-12 bg-blue-600" aria-hidden="true" />
      </div>
    </AnimateOnScroll>
  );
}
