import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { SiteLayout } from "@/components/site/SiteLayout";
import { pagesQuery } from "@/lib/site-data";
import { useSitePreferences } from "@/lib/site-preferences";
import { useAutoTranslate } from "@/lib/auto-translate";

export const Route = createFileRoute("/page/$slug")({
  head: ({ params }) => {
    const name = params.slug.replace(/-/g, " ");
    return {
      meta: [
        { title: `${name} — Safe Service` },
        { name: "description", content: `Safe Service এর ${name} সম্পর্কিত তথ্য ও নীতিমালা।` },
        { property: "og:title", content: `${name} — Safe Service` },
        { property: "og:description", content: `Safe Service এর ${name} পেজ।` },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: StaticPage,
});

function StaticPage() {
  const { slug } = Route.useParams();
  const { data: pages, isLoading } = useQuery(pagesQuery);
  const page = (pages ?? []).find((p) => p.slug === slug);
  const { t } = useSitePreferences();
  const { tr } = useAutoTranslate();

  return (
    <SiteLayout>
      <article className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="break-words font-display text-3xl font-bold sm:text-4xl">{page ? tr(page.title) : slug.replace(/-/g, " ")}</h1>
        <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
          {page?.content ? tr(page.content) : isLoading ? t("loading") : t("pageEmpty")}
        </div>
      </article>
    </SiteLayout>
  );
}
