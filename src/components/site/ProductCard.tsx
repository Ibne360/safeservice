import { Link } from "@tanstack/react-router";

import { productImages, type Product } from "@/lib/site-data";
import { useSitePreferences } from "@/lib/site-preferences";

export function ProductCard({ product }: { product: Product }) {
  const image = productImages(product)[0];
  const { language, t } = useSitePreferences();

  return (
    <Link
      to="/product/$slug"
      params={{ slug: product.slug }}
      className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:border-primary/50 soft-glow"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
        {image ? (
          <img
            src={image}
            alt={product.title}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid size-full place-items-center font-display text-3xl text-muted-foreground/40">
            {product.title.charAt(0)}
          </div>
        )}
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-highlight px-2.5 py-1 text-[11px] font-semibold text-highlight-foreground">
            {product.badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-display text-base font-semibold leading-snug group-hover:text-primary">{product.title}</h3>
        {product.short_description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">{product.short_description}</p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-sm font-medium text-primary">{t("priceContact")}</span>
          <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground group-hover:border-primary/50 group-hover:text-primary">
            {t("details")}
          </span>
        </div>
      </div>
    </Link>
  );
}
