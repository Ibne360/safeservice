import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type SiteSettings = Database["public"]["Tables"]["site_settings"]["Row"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Banner = Database["public"]["Tables"]["banners"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Page = Database["public"]["Tables"]["pages"]["Row"];

export const settingsQuery = queryOptions({
  queryKey: ["site_settings"],
  queryFn: async (): Promise<SiteSettings | null> => {
    const { data, error } = await supabase.from("site_settings").select("*").eq("id", "main").maybeSingle();
    if (error) throw error;
    return data;
  },
});

export const categoriesQuery = queryOptions({
  queryKey: ["categories"],
  queryFn: async (): Promise<Category[]> => {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (error) throw error;
    return data ?? [];
  },
});

export const bannersQuery = queryOptions({
  queryKey: ["banners"],
  queryFn: async (): Promise<Banner[]> => {
    const { data, error } = await supabase.from("banners").select("*").order("sort_order", { ascending: true });
    if (error) throw error;
    return data ?? [];
  },
});

export const productsQuery = queryOptions({
  queryKey: ["products"],
  queryFn: async (): Promise<Product[]> => {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
});

export const pagesQuery = queryOptions({
  queryKey: ["pages"],
  queryFn: async (): Promise<Page[]> => {
    const { data, error } = await supabase.from("pages").select("*").order("sort_order", { ascending: true });
    if (error) throw error;
    return data ?? [];
  },
});

export function productImages(product: Pick<Product, "images">): string[] {
  const raw = product.images;
  if (Array.isArray(raw)) return raw.filter((x): x is string => typeof x === "string" && x.length > 0);
  return [];
}

export function formatPrice(product: Pick<Product, "price" | "currency">, locale = "en", fallback = "দাম জানতে যোগাযোগ করুন"): string {
  if (product.price == null) return fallback;
  const symbol = product.currency === "BDT" ? "৳" : `${product.currency} `;
  return `${symbol}${Number(product.price).toLocaleString(locale)}`;
}

export function contactHref(settings: SiteSettings | null | undefined, productTitle?: string): string {
  const message = productTitle ? `Hi, I want to order: ${productTitle}` : "Hi, I need help with a service.";
  const wa = settings?.contact_whatsapp?.replace(/[^\d+]/g, "");
  if (wa) return `https://wa.me/${wa.replace(/^\+/, "")}?text=${encodeURIComponent(message)}`;
  if (settings?.contact_telegram) {
    const handle = settings.contact_telegram.replace(/^@/, "").replace("https://t.me/", "");
    return `https://t.me/${handle}`;
  }
  if (settings?.contact_email) return `mailto:${settings.contact_email}?subject=${encodeURIComponent(message)}`;
  return "/contact";
}

export function categoryTree(categories: Category[]) {
  const parents = categories.filter((c) => !c.parent_id);
  return parents.map((parent) => ({
    ...parent,
    children: categories.filter((c) => c.parent_id === parent.id),
  }));
}
