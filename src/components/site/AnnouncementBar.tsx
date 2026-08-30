import { useQuery } from "@tanstack/react-query";
import { settingsQuery } from "@/lib/site-data";
import { useAutoTranslate } from "@/lib/auto-translate";

export function AnnouncementBar() {
  const { data } = useQuery(settingsQuery);
  const { tr } = useAutoTranslate();
  if (!data?.announcement_enabled || !data.announcement_text) return null;

  const text = tr(data.announcement_text);
  const content = (
    <span className="inline-flex items-center gap-10 px-5 text-xs tracking-wide text-primary-foreground/90 sm:text-sm">
      {Array.from({ length: 4 }).map((_, i) => (
        <span key={i} className="inline-flex items-center gap-3">
          <span className="h-1 w-1 rounded-full bg-primary-foreground/60" />
          {text}
        </span>
      ))}
    </span>
  );

  const bar = (
    <div className="flex w-max marquee">
      {content}
      {content}
    </div>
  );

  return (
    <div className="overflow-hidden bg-primary py-1.5 sm:py-2">
      {data.announcement_link ? (
        <a href={data.announcement_link} className="block">
          {bar}
        </a>
      ) : (
        bar
      )}
    </div>
  );
}
