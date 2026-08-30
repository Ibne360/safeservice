import { useQuery } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import { Grid2x2 } from "lucide-react";

import { iconForCategory } from "@/lib/category-icons";
import { categoriesQuery } from "@/lib/site-data";

export function BottomNav() {
  const { data: categories } = useQuery(categoriesQuery);
  const { pathname, search } = useRouterState({
    select: (s) => ({ pathname: s.location.pathname, search: s.location.search as { cat?: string } }),
  });

  const top = (categories ?? []).filter((c) => !c.parent_id);
  const activeSlug = pathname === "/" ? search?.cat ?? null : null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-md lg:hidden">
      <div className="flex snap-x gap-0.5 overflow-x-auto px-1.5 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <NavItem to={null} label="All" active={pathname === "/" && !activeSlug} Icon={Grid2x2} />
        {top.map((cat) => (
          <NavItem
            key={cat.id}
            to={cat.slug}
            label={cat.name}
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
  to: string | null;
  label: string;
  active: boolean;
  Icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Link
      to="/"
      search={to ? ({ cat: to } as never) : ({} as never)}
      className={`flex min-w-[4.25rem] shrink-0 snap-start flex-col items-center gap-0.5 rounded-lg px-1.5 py-1 text-[10px] font-medium transition-colors ${
        active ? "bg-primary/10 text-primary" : "text-muted-foreground"
      }`}
    >
      <Icon className="size-[18px]" />
      <span className="max-w-[4.5rem] truncate">{label}</span>
    </Link>
  );
}
