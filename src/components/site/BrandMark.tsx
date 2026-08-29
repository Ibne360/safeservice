export function BrandMark({ className = "size-9" }: { className?: string }) {
  return (
    <span className={`relative grid shrink-0 place-items-center overflow-hidden rounded-lg bg-logo shadow-sm ${className}`} aria-hidden="true">
      <svg viewBox="0 0 48 48" className="size-full" fill="none">
        <path d="M24 3.5 41 10v11.4C41 32.2 34.4 40 24 44.5 13.6 40 7 32.2 7 21.4V10l17-6.5Z" fill="currentColor" className="text-logo-shield" />
        <path d="M24 8.3 36.5 13v8.6c0 7.7-4.4 13.5-12.5 17.4-8.1-3.9-12.5-9.7-12.5-17.4V13L24 8.3Z" stroke="currentColor" className="text-logo-line" strokeWidth="1.6" />
        <path d="M30.6 16.2c-1.8-1.2-4-1.8-6.4-1.8-4.3 0-7.2 2-7.2 5.1 0 6.8 11.9 3.8 11.9 7.5 0 1.4-1.5 2.3-4 2.3-2.7 0-5.5-.9-7.5-2.6l-2.1 3.7c2.5 2 5.9 3.1 9.4 3.1 4.8 0 7.9-2.2 7.9-5.7 0-7.2-11.9-4.2-11.9-7.6 0-1.2 1.3-1.9 3.6-1.9 2 0 4 .6 5.7 1.6l.6-3.7Z" fill="currentColor" className="text-logo-letter" />
        <path d="m34.5 8.5 2 3.7 3.7 2-3.7 2-2 3.7-2-3.7-3.7-2 3.7-2 2-3.7Z" fill="currentColor" className="text-logo-spark" />
      </svg>
    </span>
  );
}