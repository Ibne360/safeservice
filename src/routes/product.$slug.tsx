import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, MessageCircle, Send, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { ProductCard } from "@/components/site/ProductCard";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import {
  categoriesQuery,
  contactHref,
  productImages,
  productsQuery,
  settingsQuery,
} from "@/lib/site-data";
import { useSitePreferences } from "@/lib/site-preferences";
import { useAutoTranslate } from "@/lib/auto-translate";
import { useTrackView } from "@/lib/recent-views";


export const Route = createFileRoute("/product/$slug")({
  head: ({ params }) => {
    const name = params.slug.replace(/-/g, " ");
    return {
      meta: [
        { title: `${name} — Safe Service` },
        { name: "description", content: `${name} সার্ভিসের বিস্তারিত, দাম ও ডেলিভারি সময় দেখুন। অর্ডারে সরাসরি যোগাযোগ করুন।` },
        { property: "og:title", content: `${name} — Safe Service` },
        { property: "og:description", content: `${name} — দাম, বিস্তারিত ও অর্ডারের নিয়ম।` },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: products, isLoading } = useQuery(productsQuery);
  const { data: categories } = useQuery(categoriesQuery);
  const { data: settings } = useQuery(settingsQuery);
  const [tab, setTab] = useState<"description" | "additional">("description");
  const [active, setActive] = useState(0);
  const { t } = useSitePreferences();
  const { tr } = useAutoTranslate();

  const product = (products ?? []).find((p) => p.slug === slug);
  const category = (categories ?? []).find((c) => c.id === product?.category_id);
  const images = product ? productImages(product) : [];
  const related = (products ?? []).filter((p) => p.id !== product?.id && p.category_id === product?.category_id).slice(0, 4);
  useTrackView(product?.slug);


  if (!product) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-6xl px-4 py-24 text-center">
          <p className="text-muted-foreground">{isLoading ? t("loading") : t("missing")}</p>
        </div>
      </SiteLayout>
    );
  }

  const href = product.contact_url || contactHref(settings, product.title);

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-7xl px-3 py-5 sm:px-5 sm:py-7 lg:px-6 lg:py-10">
        <nav className="overflow-hidden text-ellipsis whitespace-nowrap text-xs text-muted-foreground">
          <Link to="/" className="hover:text-primary">
            {t("home")}
          </Link>
          {category && (
            <>
              {" / "}
              <Link to="/category/$slug" params={{ slug: category.slug }} className="hover:text-primary">
                {tr(category.name)}
              </Link>
            </>
          )}
          {" / "}
          <span className="text-foreground">{tr(product.title)}</span>
        </nav>

        <div className="mt-4 grid items-start gap-6 sm:mt-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
          <div className="mx-auto w-full max-w-xl md:sticky md:top-24">
            <div className="overflow-hidden rounded-xl border border-border bg-surface-2 sm:rounded-2xl">
              {images[active] ? (
                <img src={images[active]} alt={product.title} className="aspect-[4/3] w-full object-cover" />
              ) : (
                <div className="grid aspect-[4/3] place-items-center font-display text-5xl text-muted-foreground/30">
                  {product.title.charAt(0)}
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {images.map((img, i) => (
                  <Button type="button" variant="ghost"
                    key={img}
                    onClick={() => setActive(i)}
                    className={`size-14 shrink-0 overflow-hidden rounded-lg border p-0 sm:size-16 lg:size-20 ${i === active ? "border-primary" : "border-border"}`}
                  >
                    <img src={img} alt="" className="size-full object-cover" />
                  </Button>
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0 md:pt-1 lg:pt-3">
            {product.badge && (
              <span className="rounded-full bg-highlight px-2.5 py-1 text-[11px] font-semibold text-highlight-foreground">
                {tr(product.badge)}
              </span>
            )}
            <h1 className="mt-2.5 break-words font-display text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">{tr(product.title)}</h1>
            {product.short_description && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">{tr(product.short_description)}</p>}

            <div className="mt-4 sm:mt-5">
              <span className="font-display text-lg font-semibold text-primary sm:text-xl">{t("priceContact")}</span>
            </div>
            {product.price_note && <p className="mt-1 text-xs text-muted-foreground">{tr(product.price_note)}</p>}

            <div className="mt-4 space-y-2.5 border-y border-border py-4 text-sm leading-relaxed text-muted-foreground sm:mt-5">
              {product.delivery_time && (
                <p className="flex items-center gap-2">
                  <Clock className="size-4 shrink-0 text-primary" /> {t("delivery")}: {tr(product.delivery_time)}
                </p>
              )}
              <p className="flex items-center gap-2">
                <ShieldCheck className="size-4 shrink-0 text-primary" /> {t("directOnly")}
              </p>
            </div>

            <div className="mt-5 grid gap-2.5 sm:flex sm:flex-wrap lg:mt-6">
              <Button asChild className="w-full rounded-full sm:w-auto">
                <a href={href} target="_blank" rel="noreferrer">
                  <MessageCircle className="size-4" /> {t("messageOrder")}
                </a>
              </Button>
              {settings?.contact_telegram && (
                <Button asChild variant="outline" className="w-full rounded-full sm:w-auto">
                  <a
                    href={`https://t.me/${settings.contact_telegram.replace(/^@/, "").replace("https://t.me/", "")}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Send className="size-4" /> Telegram
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-9 border-t border-border pt-6 sm:mt-12 sm:pt-8 lg:mt-14">
          <div className="inline-flex max-w-full gap-1 overflow-x-auto rounded-lg bg-surface-2 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {(["description", "additional"] as const).map((tabName) => (
              <Button type="button" variant="ghost"
                key={tabName}
                onClick={() => setTab(tabName)}
                className={`h-8 shrink-0 rounded-md px-3 text-xs sm:px-4 sm:text-sm ${tab === tabName ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"}`}
              >
                {t(tabName)}
              </Button>
            ))}
          </div>
          <div className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-7 text-muted-foreground sm:mt-5">
            {tab === "description"
              ? (product.description ? tr(product.description) : t("comingSoon"))
              : (product.additional_info ? tr(product.additional_info) : t("noAdditional"))}
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-10 border-t border-border pt-7 sm:mt-14 sm:pt-9">
            <h2 className="font-display text-xl font-semibold sm:text-2xl">{t("related")}</h2>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-5 sm:gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </SiteLayout>
  );
}
