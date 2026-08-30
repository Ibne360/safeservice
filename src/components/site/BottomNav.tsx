import { useQuery } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";

import { iconForCategory } from "@/lib/category-icons";
import { categoriesQuery } from "@/lib/site-data";
import { useAutoTranslate } from "@/lib/auto-translate";

export function BottomNav() {
  const { data: categories } = useQuery(categoriesQuery);
  const { tr } = useAutoTranslate();
  const { pathname, search } = useRouterState({
    select: (s) => ({ pathname: s.location.pathname, search: s.location.search as { cat?: string } }),
  });

  const top = (categories ?? []).filter((c) => !c.parent_id);
  const activeSlug = pathname === "/" ? search?.cat ?? null : null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-md lg:hidden">
      <div className="flex w-full justify-between px-1 py-1.5">
        {top.map((cat) => (
          <NavItem
            key={cat.id}
            to={cat.slug}
            label={tr(cat.name)}
            active={activeSlug === cat.slug}
            Icon={iconForCategory(cat)}
          />
        ))}
      </div>
    </nav>
  );
}

function NavItem({
  to,
  label,
  active,
  Icon,
}: {
  to: string;
  label: string;
  active: boolean;
  Icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Link
      to="/"
      search={{ cat: to } as never}
      className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1 text-[10px] font-medium transition-colors ${
        active ? "bg-primary/10 text-primary" : "text-muted-foreground"
      }`}
    >
      <Icon className="size-[18px] shrink-0" />
      <span className="w-full truncate text-center leading-none">{label}</span>
    </Link>
  );
}
