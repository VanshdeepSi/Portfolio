'use client';

import { footerContent } from '@/lib/content';

export function Footer() {
  const handleBackToTop = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="px-6 py-10 border-t border-zinc-800 bg-zinc-950">
      <div className="mx-auto max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-sm text-zinc-500">
          <span>{footerContent.text}</span>
          <span className="mx-2">·</span>
          <span>{footerContent.builtWith}</span>
        </div>

        <button
          onClick={handleBackToTop}
          className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 rounded"
          aria-label="Back to top"
        >
          ↑ Top
        </button>
      </div>
    </footer>
  );
}
