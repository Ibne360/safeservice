import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  Boxes,
  ChevronRight,
  CircleDollarSign,
  Crown,
  Grid2x2,
  Headphones,
  Landmark,
  Mail,
  Megaphone,
  MessageCircle,
  Sparkles,
  Star,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";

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

const categoryIcons: Array<{ terms: string[]; icon: LucideIcon }> = [
  { terms: ["subscription", "সাবস্ক্রিপশন"], icon: Crown },
  { terms: ["service", "সার্ভিস", "design", "ডিজাইন"], icon: Sparkles },
  { terms: ["email", "ইমেইল", "mail"], icon: Mail },
  { terms: ["social", "সোশ্যাল"], icon: Users },
  { terms: ["ads", "advert", "বিজ্ঞাপন"], icon: Megaphone },
  { terms: ["review", "রিভিউ"], icon: Star },
  { terms: ["bank", "ব্যাংক"], icon: Landmark },
  { terms: ["account", "অ্যাকাউন্ট"], icon: BadgeCheck },
  { terms: ["payment", "পেমেন্ট"], icon: CircleDollarSign },
];

function iconForCategory(category: Category): LucideIcon {
  const searchable = `${category.name} ${category.slug}`.toLocaleLowerCase();
  return categoryIcons.find(({ terms }) => terms.some((term) => searchable.includes(term)))?.icon ?? Boxes;
}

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
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const recentSlugs = useRecentViews();

  const list = categories ?? [];
  const all = products ?? [];
  const tree = categoryTree(list);
  const tx = (k: Parameters<typeof uiText>[1]) => uiText(language, k);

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
          <span className="shrink-0 text-xs text-muted-foreground">{all.length}</span>
        </button>

        <div className="mt-0.5 space-y-px">
          {tree.map((cat) => {
            const isOpen = open[cat.id] ?? false;
            const active = selected === cat.id;
            const CategoryIcon = iconForCategory(cat);
            return (
              <div key={cat.id}>
                <div
                   className={`flex items-center gap-1 rounded-lg pr-1 transition-colors ${
                    active ? "bg-primary/10" : "hover:bg-secondary"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(cat.id)}
                     className={`flex min-w-0 flex-1 items-center gap-2 truncate px-2.5 py-1.5 text-start text-sm ${
                      active ? "font-medium text-primary" : "text-foreground"
                    }`}
                  >
                    <CategoryIcon className="size-4 shrink-0" />
                    <span className="truncate">{cat.name}</span>
                  </button>
                  <span className="shrink-0 text-xs text-muted-foreground">{countFor(cat)}</span>
                  {cat.children.length > 0 && (
                    <button
                      type="button"
                      aria-label={cat.name}
                      aria-expanded={isOpen}
                      onClick={() => setOpen((s) => ({ ...s, [cat.id]: !isOpen }))}
                      className="grid size-7 shrink-0 place-items-center rounded-lg text-muted-foreground hover:text-foreground"
                    >
                      <ChevronRight className={`size-4 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                    </button>
                  )}
                </div>

                {isOpen && cat.children.length > 0 && (
                  <div className="ml-4 border-s border-border ps-2">
                    {cat.children.map((child) => {
                      const childActive = selected === child.id;
                      const ChildIcon = iconForCategory(child);
                      return (
                        <button
                          key={child.id}
                          type="button"
                          onClick={() => onSelect(child.id)}
                          className={`flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                            childActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <ChildIcon className="size-3.5 shrink-0" />
                          <span className="min-w-0 flex-1 truncate text-start">{child.name}</span>
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {all.filter((p) => p.category_id === child.id).length}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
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
                <span className="min-w-0 flex-1 truncate text-xs text-foreground">{p.title}</span>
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
