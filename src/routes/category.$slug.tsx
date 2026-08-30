import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { ProductCard } from "@/components/site/ProductCard";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { categoriesQuery, productsQuery } from "@/lib/site-data";
import { useSitePreferences } from "@/lib/site-preferences";
import { useAutoTranslate } from "@/lib/auto-translate";

export const Route = createFileRoute("/category/$slug")({
  head: ({ params }) => {
    const name = params.slug.replace(/-/g, " ");
    return {
      meta: [
        { title: `${name} — Safe Service` },
        { name: "description", content: `${name} ক্যাটাগরির সব ডিজিটাল সার্ভিস ও দাম দেখুন Safe Service এ।` },
        { property: "og:title", content: `${name} — Safe Service` },
        { property: "og:description", content: `${name} ক্যাটাগরির সব ডিজিটাল সার্ভিস এক জায়গায়।` },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const { data: categories } = useQuery(categoriesQuery);
  const { data: products } = useQuery(productsQuery);
  const { t } = useSitePreferences();
  const { tr } = useAutoTranslate();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const category = (categories ?? []).find((c) => c.slug === slug);
  const children = (categories ?? []).filter((c) => c.parent_id === category?.id);
  const ids = selectedCategoryId
    ? [selectedCategoryId]
    : category
      ? [category.id, ...children.map((c) => c.id)]
      : [];
  const items = (products ?? []).filter((p) => p.category_id && ids.includes(p.category_id));

  useEffect(() => {
    setSelectedCategoryId(null);
  }, [slug]);

  return (
    <SiteLayout>
      {category?.image_url && (
        <section className="relative isolate min-h-72 overflow-hidden border-b border-border sm:min-h-80">
          <img src={category.image_url} alt="" width={1536} height={864} className="absolute inset-0 -z-20 size-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-hero-overlay" />
          <div className="mx-auto flex min-h-72 w-full max-w-7xl items-center px-4 py-12 sm:min-h-80 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase text-primary">Digital advertising</p>
              <h1 className="mt-3 font-display text-4xl font-bold text-hero-strong sm:text-5xl">{tr(category.name)}</h1>
              {category.description && <p className="mt-3 text-sm leading-relaxed text-hero-foreground sm:text-base">{tr(category.description)}</p>}
            </div>
          </div>
        </section>
      )}
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        <nav className="text-xs text-muted-foreground">
          <Link to="/" className="hover:text-primary">
            {t("home")}
          </Link>{" "}
          / <span className="text-foreground">{category ? tr(category.name) : slug}</span>
        </nav>
        {!category?.image_url && <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{category ? tr(category.name) : slug}</h1>}
        {!category?.image_url && category?.description && <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{tr(category.description)}</p>}

        {children.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2" aria-label="Service categories">
            <Button
              type="button"
              variant={selectedCategoryId === null ? "default" : "outline"}
              onClick={() => setSelectedCategoryId(null)}
              className="rounded-full"
            >
              {t("all")}
            </Button>
            {children.map((c) => (
              <Button
                key={c.id}
                type="button"
                variant={selectedCategoryId === c.id ? "default" : "outline"}
                onClick={() => setSelectedCategoryId(c.id)}
                className="rounded-full"
              >
                {tr(c.name)}
              </Button>
            ))}
          </div>
        )}

        {items.length === 0 ? (
          <p className="mt-16 text-center text-muted-foreground">{t("categoryEmpty")}</p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
