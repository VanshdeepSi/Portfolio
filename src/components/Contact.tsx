import { contactContent } from '@/lib/content';
import { SectionHeading } from './SectionHeading';
import { AnimateOnScroll } from './AnimateOnScroll';

export function Contact() {
  return (
    <section id="contact" className="px-6 py-20 md:py-28">
      <div className="mx-auto max-w-5xl">
        <SectionHeading>Contact</SectionHeading>

        <AnimateOnScroll delay={0.1}>
          <div className="max-w-lg">
            <p className="text-xl md:text-2xl font-semibold text-zinc-100 mb-3">
              {contactContent.heading}
            </p>
            <p className="text-zinc-400 text-base leading-relaxed mb-8">
              {contactContent.subtext}
            </p>

            <ul className="space-y-4">
              {contactContent.links.map((link) => (
                <li key={link.platform}>
                  <a
                    href={link.url}
                    target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                    rel={link.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                    className="group inline-flex items-center gap-3 text-zinc-400 hover:text-emerald-400 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 rounded"
                  >
                    <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider w-16 shrink-0">
                      {link.platform}
                    </span>
                    <span className="text-base font-medium group-hover:underline underline-offset-4">
                      {link.label}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
