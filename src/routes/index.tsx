import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Clock, Headphones, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { ProductCard } from "@/components/site/ProductCard";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { bannersQuery, categoriesQuery, categoryTree, productsQuery, settingsQuery } from "@/lib/site-data";
import { useSitePreferences } from "@/lib/site-preferences";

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

function Hero() {
  const { data: banners } = useQuery(bannersQuery);
  const list = banners ?? [];
  const [index, setIndex] = useState(0);
  const { t } = useSitePreferences();

  useEffect(() => {
    if (list.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % list.length), 6000);
    return () => clearInterval(t);
  }, [list.length]);

  const banner = list[index % Math.max(list.length, 1)];

  return (
    <section className="relative isolate min-h-[33rem] overflow-hidden border-b border-border sm:min-h-[36rem] lg:min-h-[39rem]">
      {banner?.image_url && (
        <picture className="absolute inset-0 -z-20">
          {banner.mobile_image_url && <source media="(max-width: 639px)" srcSet={banner.mobile_image_url} />}
          <img src={banner.image_url} alt="" className="size-full object-cover" />
        </picture>
      )}
      <div className={`absolute inset-0 -z-10 ${banner?.image_url ? "bg-hero-overlay" : "bg-hero-fallback"}`} />
      <div className="mx-auto flex min-h-[33rem] w-full max-w-7xl items-center px-4 py-14 sm:min-h-[36rem] sm:px-6 sm:py-20 lg:min-h-[39rem]">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-hero-border bg-hero-surface px-3 py-1.5 text-xs text-hero-foreground backdrop-blur-sm">
            <ShieldCheck className="size-3.5 text-primary" /> {t("trusted")}
          </span>
          <h1 className="mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.08] text-hero-strong sm:text-5xl lg:text-6xl">
            {banner?.title ?? t("heroTitle")}
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-hero-foreground sm:text-base lg:text-lg">
            {banner?.subtitle ?? t("heroSubtitle")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {banner?.primary_button_label && banner.primary_button_url && (
              <a
                href={banner.primary_button_url}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
              >
                {banner.primary_button_label} <ArrowRight className="size-4" />
              </a>
            )}
            {banner?.secondary_button_label && banner.secondary_button_url && (
              <a
                href={banner.secondary_button_url}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-hero-border bg-hero-surface px-6 py-3 text-sm font-semibold text-hero-strong backdrop-blur-sm transition-colors hover:border-primary/60 hover:text-primary"
              >
                {banner.secondary_button_label}
              </a>
            )}
            {!banner && (
              <Link
                to="/services"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
              >
                {t("services")} <ArrowRight className="size-4 rtl:rotate-180" />
              </Link>
            )}
          </div>

          {list.length > 1 && (
            <div className="mt-8 flex gap-1.5">
              {list.map((b, i) => (
                <Button type="button" variant="ghost"
                  key={b.id}
                  aria-label={`Banner ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-2 min-h-0 rounded-full p-0 transition-all ${i === index ? "w-8 bg-primary hover:bg-primary" : "w-3 bg-hero-foreground/40 hover:bg-hero-foreground/60"}`}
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
    <section className="border-b border-border bg-surface/30">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-5 px-4 py-7 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:py-8">
        {items.map((it) => (
          <div key={it.title} className="flex items-start gap-3">
            <it.icon className="mt-0.5 size-5 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-semibold">{it.title}</p>
              <p className="text-xs text-muted-foreground">{it.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function HomePage() {
  const { data: categories } = useQuery(categoriesQuery);
  const { data: products } = useQuery(productsQuery);
  const { data: settings } = useQuery(settingsQuery);
  const tree = categoryTree(categories ?? []);
  const all = products ?? [];
  const { t } = useSitePreferences();

  return (
    <SiteLayout>
      <Hero />
      <TrustStrip />

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        {all.some((p) => p.is_featured) && (
          <section className="py-12 sm:py-14">
            <SectionHeading title={t("featured")} subtitle={t("featuredSub")} to="/services" />
            <div className="mt-7 grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 lg:grid-cols-4 lg:gap-5">
              {all
                .filter((p) => p.is_featured)
                .slice(0, 8)
                .map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
            </div>
          </section>
        )}

        {tree.map((cat) => {
          const ids = [cat.id, ...cat.children.map((c) => c.id)];
          const items = all.filter((p) => p.category_id && ids.includes(p.category_id));
          if (items.length === 0) return null;
          return (
            <section key={cat.id} className="border-t border-border py-12 sm:py-14">
              <SectionHeading
                title={cat.name}
                subtitle={cat.description ?? `${items.length} টি সার্ভিস`}
                to="/category/$slug"
                params={{ slug: cat.slug }}
              />
              <div className="mt-7 grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 lg:grid-cols-4 lg:gap-5">
                {items.slice(0, 8).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          );
        })}

        <section className="my-12 rounded-xl border border-border bg-surface p-6 text-center sm:my-16 sm:p-12">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">{t("notFoundCta")}</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground">
            {settings?.site_name ?? "Safe Service"} — {t("notFoundCtaText")}
          </p>
          <Link
            to="/contact"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
          >
            {t("contact")} <ArrowRight className="size-4 rtl:rotate-180" />
          </Link>
        </section>
      </div>
    </SiteLayout>
  );
}

function SectionHeading({
  title,
  subtitle,
  to,
  params,
}: {
  title: string;
  subtitle?: string;
  to: string;
  params?: Record<string, string>;
}) {
  const { t } = useSitePreferences();
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-2xl font-semibold sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      <Link
        to={to}
        params={params as never}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
      >
        {t("viewAll")} <ArrowRight className="size-4 rtl:rotate-180" />
      </Link>
    </div>
  );
}
