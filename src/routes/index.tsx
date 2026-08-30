import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Clock, Headphones, Search, ShieldCheck, SlidersHorizontal, Zap } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { CatalogueSidebar } from "@/components/site/CatalogueSidebar";
import { ProductCard } from "@/components/site/ProductCard";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { bannersQuery, categoriesQuery, productsQuery, type Product } from "@/lib/site-data";
import { useSitePreferences } from "@/lib/site-preferences";
import { uiText, type UiKey } from "@/lib/ui-text";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Safe Service — বিশ্বস্ত ডিজিটাল সার্ভিস ও সাবস্ক্রিপশন" },
      {
        name: "description",
        content:
          "সাবস্ক্রিপশন, সফটওয়্যার কী, AI টুলস ও ডিজাইন সার্ভিস — Safe Service থেকে সরাসরি যোগাযোগ করে দ্রুত ডেলিভারিতে অর্ডার করুন।",
      },
      { property: "og:title", content: "Safe Service — বিশ্বস্ত ডিজিটাল সার্ভিস" },
      {
        property: "og:description",
        content: "ডিজিটাল সাবস্ক্রিপশন, সফটওয়্যার ও ডিজাইন সার্ভিস। অর্ডার করতে সরাসরি মেসেজ করুন।",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const INSTANT = /minute|মিনিট|instant|ইনস্ট্যান্ট|তাৎক্ষণিক/i;

function HeroBanner() {
  const { data: banners } = useQuery(bannersQuery);
  const list = banners ?? [];
  const [index, setIndex] = useState(0);
  const { t } = useSitePreferences();

  useEffect(() => {
    if (list.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % list.length), 6000);
    return () => clearInterval(id);
  }, [list.length]);

  const banner = list[index % Math.max(list.length, 1)];

  return (
    <section className="relative isolate overflow-hidden rounded-3xl border border-border">
      {banner?.image_url && (
        <picture className="absolute inset-0 -z-20">
          {banner.mobile_image_url && <source media="(max-width: 639px)" srcSet={banner.mobile_image_url} />}
          <img src={banner.image_url} alt="" className="size-full object-cover" />
        </picture>
      )}
      <div className={`absolute inset-0 -z-10 ${banner?.image_url ? "bg-hero-overlay" : "bg-hero-fallback"}`} />
      <div className="flex min-h-56 flex-col justify-center px-5 py-10 sm:min-h-64 sm:px-10 sm:py-14">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-hero-border bg-hero-surface px-3 py-1.5 text-xs text-hero-foreground backdrop-blur-sm">
          <ShieldCheck className="size-3.5 text-primary" /> {t("trusted")}
        </span>
        <h1 className="mt-4 max-w-2xl font-display text-2xl font-bold leading-tight text-hero-strong sm:text-4xl">
          {banner?.title ?? t("heroTitle")}
        </h1>
        <p className="mt-3 max-w-xl text-sm text-hero-foreground sm:text-base">{banner?.subtitle ?? t("heroSubtitle")}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {banner?.primary_button_label && banner.primary_button_url ? (
            <a
              href={banner.primary_button_url}
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              {banner.primary_button_label} <ArrowRight className="size-4 rtl:rotate-180" />
            </a>
          ) : (
            <Link
              to="/services"
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              {t("services")} <ArrowRight className="size-4 rtl:rotate-180" />
            </Link>
          )}
          {list.length > 1 && (
            <div className="flex gap-1.5">
              {list.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  aria-label={`Banner ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition-all ${i === index ? "w-8 bg-primary" : "w-3 bg-hero-foreground/40"}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function TrustStrip() {
  const { t } = useSitePreferences();
  const items = [
    { icon: Clock, title: t("fast"), text: t("fastText") },
    { icon: BadgeCheck, title: t("warranty"), text: t("warrantyText") },
    { icon: Headphones, title: t("support"), text: t("supportText") },
    { icon: ShieldCheck, title: t("payment"), text: t("paymentText") },
  ];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((it) => (
        <div key={it.title} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
          <it.icon className="mt-0.5 size-5 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{it.title}</p>
            <p className="text-xs text-muted-foreground">{it.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

type Sort = "featured" | "newest" | "az";

function HomePage() {
  const { data: categories } = useQuery(categoriesQuery);
  const { data: products } = useQuery(productsQuery);
  const { t, language } = useSitePreferences();
  const tx = (k: UiKey) => uiText(language, k);

  const [selected, setSelected] = useState<string | null>(null);
  const [term, setTerm] = useState("");
  const [instantOnly, setInstantOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("featured");
  const [showFilters, setShowFilters] = useState(false);
  const [limit, setLimit] = useState(16);

  const all = useMemo(() => products ?? [], [products]);
  const list = categories ?? [];

  const items = useMemo(() => {
    const q = term.trim().toLowerCase();
    const childIds = list.filter((c) => c.parent_id === selected).map((c) => c.id);
    const allowed = selected ? [selected, ...childIds] : null;
    const filtered = all.filter((p: Product) => {
      if (allowed && !(p.category_id && allowed.includes(p.category_id))) return false;
      if (instantOnly && !INSTANT.test(p.delivery_time ?? "")) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        (p.short_description ?? "").toLowerCase().includes(q) ||
        (p.description ?? "").toLowerCase().includes(q)
      );
    });
    const sorted = [...filtered];
    if (sort === "az") sorted.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === "newest") sorted.sort((a, b) => b.created_at.localeCompare(a.created_at));
    else sorted.sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || a.sort_order - b.sort_order);
    return sorted;
  }, [all, list, selected, term, instantOnly, sort]);

  useEffect(() => setLimit(16), [selected, term, instantOnly, sort]);

  const topLevel = list.filter((c) => !c.parent_id);

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-4 sm:py-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[268px_minmax(0,1fr)]">
          <CatalogueSidebar selected={selected} onSelect={setSelected} />

          <div className="min-w-0 space-y-5">
            <HeroBanner />

            <div className="flex flex-wrap items-center gap-2">
              <label className="flex min-w-0 flex-1 basis-64 items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 focus-within:border-primary/60">
                <Search className="size-4 shrink-0 text-muted-foreground" />
                <input
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder={tx("searchPlaceholder")}
                  aria-label={tx("searchPlaceholder")}
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
              </label>

              <Button
                type="button"
                variant="outline"
                onClick={() => setInstantOnly((v) => !v)}
                className={`shrink-0 rounded-full ${instantOnly ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground"}`}
              >
                <Zap className="size-4" /> {tx("instant")}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => setShowFilters((v) => !v)}
                className={`shrink-0 rounded-full ${showFilters ? "border-primary text-primary" : "text-muted-foreground"}`}
              >
                <SlidersHorizontal className="size-4" /> {tx("filters")}
              </Button>
            </div>

            {showFilters && (
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-3">
                {([
                  ["featured", "featuredSort"],
                  ["newest", "newest"],
                  ["az", "az"],
                ] as [Sort, UiKey][]).map(([value, key]) => (
                  <Button
                    key={value}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSort(value)}
                    className={`rounded-full ${sort === value ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground"}`}
                  >
                    {tx(key)}
                  </Button>
                ))}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSort("featured");
                    setInstantOnly(false);
                    setTerm("");
                    setSelected(null);
                  }}
                  className="ms-auto rounded-full text-muted-foreground"
                >
                  {tx("clear")}
                </Button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span>
                <strong className="text-foreground">{items.length}</strong> {tx("productsCount")}
              </span>
              <span>
                <strong className="text-foreground">{topLevel.length}</strong> {tx("categoriesCount")}
              </span>
              <span>
                <strong className="text-foreground">{all.filter((p) => p.is_featured).length}</strong> {tx("featuredCount")}
              </span>
            </div>

            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelected(null)}
                className={`shrink-0 rounded-full ${selected === null ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground"}`}
              >
                {t("all")}
              </Button>
              {topLevel.map((c) => (
                <Button
                  key={c.id}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelected(c.id)}
                  className={`shrink-0 rounded-full ${selected === c.id ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground"}`}
                >
                  {c.name}
                </Button>
              ))}
            </div>

            {items.length === 0 ? (
              <p className="py-20 text-center text-sm text-muted-foreground">{t("noServices")}</p>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {items.slice(0, limit).map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
                {items.length > limit && (
                  <div className="flex justify-center">
                    <Button type="button" variant="outline" className="rounded-full" onClick={() => setLimit((l) => l + 16)}>
                      {t("viewAll")}
                    </Button>
                  </div>
                )}
              </>
            )}

            <TrustStrip />
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
