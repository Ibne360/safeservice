import { Link } from "@tanstack/react-router";

import { formatPrice, productImages, type Product } from "@/lib/site-data";

export function ProductCard({ product }: { product: Product }) {
  const image = productImages(product)[0];

  return (
    <Link
      to="/product/$slug"
      params={{ slug: product.slug }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:border-primary/50 soft-glow"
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
        <div className="mt-auto flex items-end justify-between pt-3">
          <div>
            <span className="font-display text-lg font-semibold text-primary">{formatPrice(product)}</span>
            {product.old_price != null && (
              <span className="ml-2 text-xs text-muted-foreground line-through">৳{Number(product.old_price)}</span>
            )}
          </div>
          <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground group-hover:border-primary/50 group-hover:text-primary">
            বিস্তারিত
          </span>
        </div>
      </div>
    </Link>
  );
}
