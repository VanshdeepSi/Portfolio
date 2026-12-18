interface Props {
  label: string;
  italicClassName?: string;
}

/**
 * Reusable single-line slot-roll label with clean flex vertical overflow clipping.
 * Primary sans line rests cleanly inside the 1.25em frame; italic serif line waits
 * below it in normal flex flow until parent `.group:hover` translates both up 100%.
 */
export function SlotRollText({ label, italicClassName = 'font-serif italic' }: Props) {
  return (
    <span className="relative inline-flex flex-col overflow-hidden h-[1.25em] leading-[1.25em] align-middle">
      <span className="block h-[1.25em] leading-[1.25em] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)]:group-hover:-translate-y-full">
        {label}
      </span>
      <span
        aria-hidden="true"
        className={`block h-[1.25em] leading-[1.25em] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)]:group-hover:-translate-y-full ${italicClassName}`}
      >
        {label}
      </span>
    </span>
  );
}
