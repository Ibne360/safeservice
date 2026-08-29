export function BrandMark({ className = "size-9" }: { className?: string }) {
  return (
    <span className={`relative grid shrink-0 place-items-center overflow-hidden rounded-lg bg-primary text-primary-foreground ${className}`} aria-hidden="true">
      <svg viewBox="0 0 40 40" className="size-full" fill="none">
        <path d="M20 4 33 9v9c0 8.2-5.2 14.5-13 18-7.8-3.5-13-9.8-13-18V9l13-5Z" fill="currentColor" opacity=".18" />
        <path d="M26.8 13.2c-1.5-1.1-3.8-1.8-6.2-1.8-3.6 0-6.2 1.8-6.2 4.7 0 6.7 11.5 3.6 11.5 7.8 0 1.4-1.4 2.3-3.7 2.3-2.6 0-5.1-.9-7-2.5l-2 3.5c2.2 1.8 5.4 2.9 8.8 2.9 4.3 0 7.1-2 7.1-5.3 0-7-11.5-4-11.5-7.8 0-1.1 1.2-1.9 3.2-1.9 1.8 0 3.8.6 5.4 1.6l.6-3.5Z" fill="currentColor" />
      </svg>
    </span>
  );
}