import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { ProductCard } from "@/components/site/ProductCard";
import { SiteLayout } from "@/components/site/SiteLayout";
import { categoriesQuery, productsQuery } from "@/lib/site-data";

type ServicesSearch = { q?: string | undefined; category?: string | undefined };

export const Route = createFileRoute("/services")({
  validateSearch: (search: Record<string, unknown>): ServicesSearch => ({
    q: typeof search['q'] === "string" && search['q'] ? search['q'] : undefined,
    category:
      typeof search['category'] === "string" && search['category'] ? search['category'] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "All Services — Safe Service" },
      {
        name: "description",
        content: "Safe Service এর সব ডিজিটাল সার্ভিস এক পেজে — সাবস্ক্রিপশন, সফটওয়্যার কী, AI টুলস ও ডিজাইন সার্ভিস।",
      },
      { property: "og:title", content: "All Services — Safe Service" },
      { property: "og:description", content: "সব ডিজিটাল সার্ভিস এক পেজে। পছন্দ করে সরাসরি যোগাযোগ করুন।" },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const { q, category } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: products } = useQuery(productsQuery);
  const { data: categories } = useQuery(categoriesQuery);

  const term = (q ?? "").toLowerCase();
  const items = (products ?? []).filter((p) => {
    const matchesTerm =
      !term ||
      p.title.toLowerCase().includes(term) ||
      (p.short_description ?? "").toLowerCase().includes(term) ||
      (p.description ?? "").toLowerCase().includes(term);
    const matchesCat = !category || (categories ?? []).find((c) => c.id === p.category_id)?.slug === category;
    return matchesTerm && matchesCat;
  });

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">{q ? `"${q}" এর ফলাফল` : "সব সার্ভিস"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{items.length} টি সার্ভিস পাওয়া গেছে</p>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={() => navigate({ search: { q, category: undefined } as never })}
            className={`rounded-full border px-4 py-1.5 text-sm ${!category ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}
          >
            সব
          </button>
          {(categories ?? [])
            .filter((c) => !c.parent_id)
            .map((c) => (
              <button
                key={c.id}
                onClick={() => navigate({ search: { q, category: c.slug } as never })}
                className={`rounded-full border px-4 py-1.5 text-sm ${category === c.slug ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}
              >
                {c.name}
              </button>
            ))}
        </div>

        {items.length === 0 ? (
          <p className="mt-16 text-center text-muted-foreground">কোনো সার্ভিস পাওয়া যায়নি।</p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
