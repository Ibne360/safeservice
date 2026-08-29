import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { ProductCard } from "@/components/site/ProductCard";
import { SiteLayout } from "@/components/site/SiteLayout";
import { categoriesQuery, productsQuery } from "@/lib/site-data";
import { useSitePreferences } from "@/lib/site-preferences";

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

  const category = (categories ?? []).find((c) => c.slug === slug);
  const children = (categories ?? []).filter((c) => c.parent_id === category?.id);
  const ids = category ? [category.id, ...children.map((c) => c.id)] : [];
  const items = (products ?? []).filter((p) => p.category_id && ids.includes(p.category_id));

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        <nav className="text-xs text-muted-foreground">
          <Link to="/" className="hover:text-primary">
            {t("home")}
          </Link>{" "}
          / <span className="text-foreground">{category?.name ?? slug}</span>
        </nav>
        <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{category?.name ?? slug}</h1>
        {category?.description && <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{category.description}</p>}

        {children.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {children.map((c) => (
              <Link
                key={c.id}
                to="/category/$slug"
                params={{ slug: c.slug }}
                className="rounded-full border border-border px-4 py-1.5 text-sm text-muted-foreground hover:border-primary/60 hover:text-primary"
              >
                {c.name}
              </Link>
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
