import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { CatalogueSidebar } from "@/components/site/CatalogueSidebar";
import { ProductCard } from "@/components/site/ProductCard";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { bannersQuery, categoriesQuery, productsQuery, type Product } from "@/lib/site-data";
import { useSitePreferences } from "@/lib/site-preferences";
import { uiText, type UiKey } from "@/lib/ui-text";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { cat?: string } =>
    typeof search["cat"] === "string" ? { cat: search["cat"] } : {},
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
      <div className="flex min-h-32 flex-col justify-center px-4 py-5 sm:min-h-44 sm:px-8 sm:px-8 sm:py-8">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-hero-border bg-hero-surface px-3 py-1.5 text-xs text-hero-foreground backdrop-blur-sm">
          <ShieldCheck className="size-3.5 text-primary" /> {t("trusted")}
        </span>
        <h1 className="mt-3 max-w-2xl font-display text-2xl font-bold leading-tight text-hero-strong sm:text-3xl">
          {banner?.title ?? t("heroTitle")}
        </h1>
        <p className="mt-3 max-w-xl text-sm text-hero-foreground sm:text-base">{banner?.subtitle ?? t("heroSubtitle")}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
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

function HomePage() {
  const { data: categories } = useQuery(categoriesQuery);
  const { data: products } = useQuery(productsQuery);
  const { t, language } = useSitePreferences();
  const tx = (k: UiKey) => uiText(language, k);

  const { cat } = Route.useSearch();
  const navigate = useNavigate();
  const [limit, setLimit] = useState(16);
  const productsStartRef = useRef<HTMLDivElement>(null);

  const all = useMemo(() => products ?? [], [products]);
  const list = useMemo(() => categories ?? [], [categories]);

  const selected = useMemo(() => (cat ? list.find((c) => c.slug === cat)?.id ?? null : null), [cat, list]);
  const setSelected = (id: string | null) => {
    const slug = id ? list.find((c) => c.id === id)?.slug : undefined;
    navigate({ to: "/", search: (slug ? { cat: slug } : {}) as never });
  };

  const selectedCat = list.find((c) => c.id === selected);
  const parentId = selectedCat?.parent_id ?? selected;
  const subCategories = parentId ? list.filter((c) => c.parent_id === parentId) : [];

  const items = useMemo(() => {
    const childIds = list.filter((c) => c.parent_id === selected).map((c) => c.id);
    const allowed = selected ? [selected, ...childIds] : null;
    return all
      .filter((p: Product) => !allowed || Boolean(p.category_id && allowed.includes(p.category_id)))
      .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || a.sort_order - b.sort_order);
  }, [all, list, selected]);

  useEffect(() => setLimit(16), [selected]);

  const topLevel = list.filter((c) => !c.parent_id);

  const handleCatalogueSelect = (categoryId: string | null) => {
    setSelected(categoryId);
    if (categoryId) {
      window.requestAnimationFrame(() => {
        productsStartRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  };

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-7xl px-3 py-4 pb-24 sm:px-4 sm:py-6 lg:pb-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[268px_minmax(0,1fr)]">
          <div className="hidden lg:block">
            <CatalogueSidebar selected={selected} onSelect={handleCatalogueSelect} />
          </div>

          <div className="min-w-0 space-y-5">
            {selected === null ? <HeroBanner /> : <div className="lg:hidden"><HeroBanner /></div>}

            {subCategories.length > 0 && (
              <div className="-mx-3 flex snap-x gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <button
                  type="button"
                  onClick={() => handleCatalogueSelect(parentId)}
                  className={`shrink-0 snap-start rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    selected === parentId ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"
                  }`}
                >
                  {t("all")}
                </button>
                {subCategories.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() => handleCatalogueSelect(child.id)}
                    className={`shrink-0 snap-start rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      selected === child.id ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"
                    }`}
                  >
                    {child.name}
                  </button>
                ))}
              </div>
            )}

            <div ref={productsStartRef} className="scroll-mt-24 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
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

            {items.length === 0 ? (
              <p className="py-20 text-center text-sm text-muted-foreground">{t("noServices")}</p>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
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
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
