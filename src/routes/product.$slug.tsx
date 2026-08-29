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
  formatPrice,
  productImages,
  productsQuery,
  settingsQuery,
} from "@/lib/site-data";
import { useSitePreferences } from "@/lib/site-preferences";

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
  const { language, t } = useSitePreferences();

  const product = (products ?? []).find((p) => p.slug === slug);
  const category = (categories ?? []).find((c) => c.id === product?.category_id);
  const images = product ? productImages(product) : [];
  const related = (products ?? []).filter((p) => p.id !== product?.id && p.category_id === product?.category_id).slice(0, 4);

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
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <nav className="overflow-hidden text-ellipsis whitespace-nowrap text-xs text-muted-foreground">
          <Link to="/" className="hover:text-primary">
            {t("home")}
          </Link>
          {category && (
            <>
              {" / "}
              <Link to="/category/$slug" params={{ slug: category.slug }} className="hover:text-primary">
                {category.name}
              </Link>
            </>
          )}
          {" / "}
          <span className="text-foreground">{product.title}</span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <div className="overflow-hidden rounded-2xl border border-border bg-surface-2">
              {images[active] ? (
                <img src={images[active]} alt={product.title} className="aspect-[4/3] w-full object-cover" />
              ) : (
                <div className="grid aspect-[4/3] place-items-center font-display text-5xl text-muted-foreground/30">
                  {product.title.charAt(0)}
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto">
                {images.map((img, i) => (
                  <button
                    key={img}
                    onClick={() => setActive(i)}
                    className={`size-20 shrink-0 overflow-hidden rounded-xl border ${i === active ? "border-primary" : "border-border"}`}
                  >
                    <img src={img} alt="" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            {product.badge && (
              <span className="rounded-full bg-highlight px-2.5 py-1 text-[11px] font-semibold text-highlight-foreground">
                {product.badge}
              </span>
            )}
            <h1 className="mt-3 break-words font-display text-3xl font-bold leading-tight sm:text-4xl">{product.title}</h1>
            {product.short_description && <p className="mt-3 text-muted-foreground">{product.short_description}</p>}

            <div className="mt-6 flex items-end gap-3">
              <span className="font-display text-3xl font-bold text-primary">{formatPrice(product, language, t("priceContact"))}</span>
              {product.old_price != null && (
                <span className="pb-1 text-sm text-muted-foreground line-through">৳{Number(product.old_price)}</span>
              )}
            </div>
            {product.price_note && <p className="mt-1 text-xs text-muted-foreground">{product.price_note}</p>}

            <div className="mt-6 space-y-2 text-sm text-muted-foreground">
              {product.delivery_time && (
                <p className="flex items-center gap-2">
                  <Clock className="size-4 shrink-0 text-primary" /> {t("delivery")}: {product.delivery_time}
                </p>
              )}
              <p className="flex items-center gap-2">
                <ShieldCheck className="size-4 shrink-0 text-primary" /> {t("directOnly")}
              </p>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
              >
                <MessageCircle className="size-4" /> {t("messageOrder")}
              </a>
              {settings?.contact_telegram && (
                <a
                  href={`https://t.me/${settings.contact_telegram.replace(/^@/, "").replace("https://t.me/", "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold hover:border-primary/60 hover:text-primary"
                >
                  <Send className="size-4" /> Telegram
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-border pt-8">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {(["description", "additional"] as const).map((t) => (
              <Button type="button" variant="ghost"
                key={t}
                onClick={() => setTab(t)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm ${tab === t ? "bg-secondary text-foreground" : "text-muted-foreground"}`}
              >
                {t === "description" ? useSitePreferencesLabel("description") : useSitePreferencesLabel("additional")}
              </Button>
            ))}
          </div>
          <div className="mt-5 max-w-3xl whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
            {tab === "description"
              ? (product.description ?? t("comingSoon"))
              : (product.additional_info ?? t("noAdditional"))}
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-16 border-t border-border pt-10">
            <h2 className="font-display text-2xl font-semibold">{t("related")}</h2>
            <div className="mt-6 grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 lg:grid-cols-4 lg:gap-5">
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

function useSitePreferencesLabel(key: "description" | "additional") {
  const { t } = useSitePreferences();
  return t(key);
}
