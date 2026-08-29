import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Clock, Headphones, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { ProductCard } from "@/components/site/ProductCard";
import { SiteLayout } from "@/components/site/SiteLayout";
import { bannersQuery, categoriesQuery, categoryTree, productsQuery, settingsQuery } from "@/lib/site-data";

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
    ],
  }),
  component: HomePage,
});

function Hero() {
  const { data: banners } = useQuery(bannersQuery);
  const list = banners ?? [];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (list.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % list.length), 6000);
    return () => clearInterval(t);
  }, [list.length]);

  const banner = list[index % Math.max(list.length, 1)];

  return (
    <section className="relative overflow-hidden border-b border-border">
      <div
        className="absolute inset-0 -z-10 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(60% 80% at 15% 10%, color-mix(in oklch, var(--color-primary) 22%, transparent), transparent 70%), radial-gradient(50% 60% at 90% 20%, color-mix(in oklch, var(--color-chart-2) 20%, transparent), transparent 70%)",
        }}
      />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" /> ৫ বছরের বিশ্বস্ত সার্ভিস
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">
            {banner?.title ?? "বিশ্বস্ত ডিজিটাল সার্ভিস, এক জায়গায়"}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
            {banner?.subtitle ??
              "সাবস্ক্রিপশন, সফটওয়্যার কী ও ডিজাইন সার্ভিস — পছন্দের সার্ভিস বেছে নিয়ে সরাসরি আমাদের সাথে যোগাযোগ করুন।"}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {banner?.primary_button_label && banner.primary_button_url && (
              <a
                href={banner.primary_button_url}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
              >
                {banner.primary_button_label} <ArrowRight className="size-4" />
              </a>
            )}
            {banner?.secondary_button_label && banner.secondary_button_url && (
              <a
                href={banner.secondary_button_url}
                className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/60 hover:text-primary"
              >
                {banner.secondary_button_label}
              </a>
            )}
            {!banner && (
              <Link
                to="/services"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
              >
                সার্ভিস দেখুন <ArrowRight className="size-4" />
              </Link>
            )}
          </div>

          {list.length > 1 && (
            <div className="mt-8 flex gap-1.5">
              {list.map((b, i) => (
                <button
                  key={b.id}
                  aria-label={`Banner ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-1.5 rounded-full transition-all ${i === index ? "w-8 bg-primary" : "w-3 bg-border"}`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-3xl border border-border bg-surface soft-glow">
            {banner?.image_url ? (
              <img src={banner.image_url} alt={banner.title ?? "Banner"} className="aspect-[4/3] w-full object-cover" />
            ) : (
              <div className="grid aspect-[4/3] place-items-center bg-surface-2 p-8 text-center">
                <div>
                  <p className="font-display text-2xl font-semibold">Instant delivery</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    অর্ডারের পর গড়ে ১০ মিনিটে ডেলিভারি, প্রতিটি সার্ভিসে ওয়ারেন্টি।
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustStrip() {
  const items = [
    { icon: Clock, title: "দ্রুত ডেলিভারি", text: "অধিকাংশ অর্ডার ১০ মিনিটে" },
    { icon: BadgeCheck, title: "ওয়ারেন্টি", text: "প্রতিটি সার্ভিসে রিপ্লেসমেন্ট" },
    { icon: Headphones, title: "২৪/৭ সাপোর্ট", text: "WhatsApp ও Telegram এ" },
    { icon: ShieldCheck, title: "নিরাপদ পেমেন্ট", text: "bKash, Nagad, Rocket" },
  ];
  return (
    <section className="border-b border-border bg-surface/30">
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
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

  return (
    <SiteLayout>
      <Hero />
      <TrustStrip />

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        {all.some((p) => p.is_featured) && (
          <section className="py-14">
            <SectionHeading title="Featured services" subtitle="সবচেয়ে জনপ্রিয় সার্ভিসগুলো" to="/services" />
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
            <section key={cat.id} className="border-t border-border py-14">
              <SectionHeading
                title={cat.name}
                subtitle={cat.description ?? `${items.length} টি সার্ভিস`}
                to="/category/$slug"
                params={{ slug: cat.slug }}
              />
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {items.slice(0, 8).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          );
        })}

        <section className="my-16 rounded-3xl border border-border bg-surface p-8 text-center sm:p-12">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">যে সার্ভিসটি খুঁজছেন পাচ্ছেন না?</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground">
            আমাদের মেসেজ করুন — {settings?.site_name ?? "Safe Service"} টিম আপনার প্রয়োজন অনুযায়ী সার্ভিস সাজিয়ে দেবে।
          </p>
          <Link
            to="/contact"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
          >
            যোগাযোগ করুন <ArrowRight className="size-4" />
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
        সব দেখুন <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}
