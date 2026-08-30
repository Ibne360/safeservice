import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Grid2x2, Headphones, MessageCircle } from "lucide-react";

import { iconForCategory } from "@/lib/category-icons";

import {
  categoriesQuery,
  categoryTree,
  contactHref,
  productsQuery,
  settingsQuery,
  type Category,
} from "@/lib/site-data";
import { useRecentViews } from "@/lib/recent-views";
import { useSitePreferences } from "@/lib/site-preferences";
import { uiText } from "@/lib/ui-text";
import { useAutoTranslate } from "@/lib/auto-translate";

export function CatalogueSidebar({
  selected,
  onSelect,
}: {
  selected: string | null;
  onSelect: (categoryId: string | null) => void;
}) {
  const { data: categories } = useQuery(categoriesQuery);
  const { data: products } = useQuery(productsQuery);
  const { data: settings } = useQuery(settingsQuery);
  const { language } = useSitePreferences();
  const { tr } = useAutoTranslate();
  const recentSlugs = useRecentViews();

  const list = categories ?? [];
  const all = products ?? [];
  const tree = categoryTree(list);
  const tx = (k: Parameters<typeof uiText>[1]) => tr(uiText(language, k));

  const countFor = (cat: Category & { children?: Category[] }) => {
    const ids = [cat.id, ...(cat.children ?? []).map((c) => c.id)];
    return all.filter((p) => p.category_id && ids.includes(p.category_id)).length;
  };

  const recent = recentSlugs
    .map((slug) => all.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 4);

  return (
    <aside className="flex w-full flex-col gap-3 self-start lg:sticky lg:top-24 lg:pb-6">
      <nav className="rounded-xl border border-border bg-card p-2.5">
        <p className="px-2 pb-1.5 pt-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {tx("catalogue")}
        </p>
        <button
          type="button"
          onClick={() => onSelect(null)}
          className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
            selected === null ? "bg-primary/10 text-primary" : "text-foreground hover:bg-secondary"
          }`}
        >
          <Grid2x2 className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate text-start">{tx("allProducts")}</span>
          <span className="w-6 shrink-0 text-end text-xs tabular-nums text-muted-foreground">{all.length}</span>
        </button>

        <div className="mt-0.5 space-y-px">
          {tree.map((cat) => {
            const active = selected === cat.id;
            const CategoryIcon = iconForCategory(cat);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelect(cat.id)}
                className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                  active ? "bg-primary/10 font-medium text-primary" : "text-foreground hover:bg-secondary"
                }`}
              >
                <CategoryIcon className="size-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate text-start">{tr(cat.name)}</span>
                <span className="w-6 shrink-0 text-end text-xs tabular-nums text-muted-foreground">{countFor(cat)}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <section className="rounded-xl border border-border bg-card p-2.5">
        <p className="px-2 pb-1.5 pt-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {tx("recentlyViewed")}
        </p>
        {recent.length === 0 ? (
          <p className="px-2 pb-2 text-xs text-muted-foreground">{tx("noRecent")}</p>
        ) : (
          <div className="space-y-0.5">
            {recent.map((p) => (
              <Link
                key={p.id}
                to="/product/$slug"
                params={{ slug: p.slug }}
                className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-secondary"
              >
                 <span className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-md bg-surface-2 text-xs text-muted-foreground">
                  {(Array.isArray(p.images) ? (p.images[0] as string | undefined) : undefined) ? (
                    <img src={(p.images as string[])[0]} alt="" className="size-full object-cover" />
                  ) : (
                    p.title.charAt(0)
                  )}
                </span>
                <span className="min-w-0 flex-1 truncate text-xs text-foreground">{tr(p.title)}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-border bg-surface p-3">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Headphones className="size-4 text-primary" />
          {tx("supportTitle")}
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground max-[900px]:hidden lg:max-h-[800px]:hidden">{tx("supportText")}</p>
        <a
          href={contactHref(settings)}
          className="mt-2.5 inline-flex min-h-8 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground"
        >
          <MessageCircle className="size-4" /> {tx("supportCta")}
        </a>
      </section>
    </aside>
  );
}
