import { Link } from "@tanstack/react-router";

import { productImages, type Product } from "@/lib/site-data";
import { useSitePreferences } from "@/lib/site-preferences";
import { useAutoTranslate } from "@/lib/auto-translate";

export function ProductCard({ product }: { product: Product }) {
  const image = productImages(product)[0];
  const { t } = useSitePreferences();
  const { tr } = useAutoTranslate();

  return (
    <Link
      to="/product/$slug"
      params={{ slug: product.slug }}
      className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card transition-all hover:-translate-y-0.5 hover:border-primary/50 soft-glow"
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
          <span className="absolute left-2 top-2 rounded-full bg-highlight px-2 py-0.5 text-[10px] font-semibold text-highlight-foreground">
            {tr(product.badge)}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-2 sm:gap-1.5 sm:p-3">
        <h3 className="line-clamp-2 min-h-8 font-display text-xs font-semibold leading-4 sm:min-h-10 sm:text-sm sm:leading-5 group-hover:text-primary">{tr(product.title)}</h3>
        {product.short_description && (
          <p className="line-clamp-1 text-xs text-muted-foreground">{tr(product.short_description)}</p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-1.5 sm:pt-2">
          <span className="truncate text-[11px] font-semibold text-primary sm:text-xs">{t("priceContact")}</span>
          <span className="hidden shrink-0 rounded-full border border-border px-2.5 py-1 text-[11px] sm:inline-block text-muted-foreground group-hover:border-primary/50 group-hover:text-primary">
            {t("details")}
          </span>
        </div>
      </div>
    </Link>
  );
}
