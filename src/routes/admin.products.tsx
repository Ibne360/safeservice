import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  AdminCard,
  Field,
  GhostButton,
  ImageField,
  PrimaryButton,
  SelectInput,
  TextArea,
  TextInput,
  Toggle,
} from "@/components/admin/ui";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { categoriesQuery, productImages, productsQuery, type Category, type Product } from "@/lib/site-data";

export const Route = createFileRoute("/admin/products")({
  component: ProductsAdmin,
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0980-\u09ff]+/g, "-")
    .replace(/^-|-$/g, "");
}

function ProductsAdmin() {
  const queryClient = useQueryClient();
  const { data: products } = useQuery(productsQuery);
  const { data: categories } = useQuery(categoriesQuery);
  const [title, setTitle] = useState("");
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["products"] });

  const create = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("products").insert({
        title,
        slug: `${slugify(title) || "service"}-${Math.random().toString(36).slice(2, 6)}`,
        sort_order: (products?.length ?? 0) + 1,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setTitle("");
      toast.success("সার্ভিস যোগ হয়েছে");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const update = useMutation({
    mutationFn: async (product: Product) => {
      const { id, created_at, updated_at, ...rest } = product;
      void created_at;
      void updated_at;
      const { error } = await supabase.from("products").update(rest).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("সেভ হয়েছে");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("মুছে ফেলা হয়েছে");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div><h1 className="font-admin-display text-2xl font-bold">Services</h1><p className="mt-1 text-sm text-admin-muted">ডিজিটাল service catalog, pricing ও delivery details পরিচালনা করুন।</p></div>

      <AdminCard title="Add service">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-56 flex-1">
            <Field label="Title">
              <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="যেমন: Canva Pro 1 Year" />
            </Field>
          </div>
          <PrimaryButton onClick={() => create.mutate()} disabled={!title.trim() || create.isPending}>
            <Plus className="size-4" /> Add
          </PrimaryButton>
        </div>
      </AdminCard>

      {(products ?? []).map((product) => (
        <ProductEditor
          key={product.id}
          product={product}
          categories={categories ?? []}
          onSave={(p) => update.mutate(p)}
          onDelete={() => remove.mutate(product.id)}
        />
      ))}
    </div>
  );
}

function ProductEditor({
  product,
  categories,
  onSave,
  onDelete,
}: {
  product: Product;
  categories: Category[];
  onSave: (p: Product) => void;
  onDelete: () => void;
}) {
  const [form, setForm] = useState(product);
  const [open, setOpen] = useState(false);
  const [imagesText, setImagesText] = useState(productImages(product).join("\n"));

  useEffect(() => {
    setForm(product);
    setImagesText(productImages(product).join("\n"));
  }, [product]);

  const set = <K extends keyof Product>(k: K, v: Product[K]) => setForm({ ...form, [k]: v });

  function save() {
    const images = imagesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    onSave({ ...form, images });
  }

  return (
    <section className="overflow-hidden rounded-xl border border-admin-border bg-admin-panel text-admin-workspace-foreground shadow-sm">
      <header className="flex items-center justify-between gap-3 p-3 sm:p-4">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <ChevronDown className={`size-4 shrink-0 text-admin-muted transition-transform ${open ? "rotate-180" : ""}`} />
          <span className="truncate font-admin-display text-[15px] font-semibold">{form.title}</span>
          {!form.is_active && (
            <span className="shrink-0 rounded-full border border-admin-border px-2 py-0.5 text-[10px] font-semibold text-admin-muted">
              inactive
            </span>
          )}
        </button>
        <div className="flex shrink-0 gap-2">
          <GhostButton onClick={onDelete} aria-label="Delete" className="px-2.5">
            <Trash2 className="size-4" />
          </GhostButton>
          <PrimaryButton onClick={save}>Save</PrimaryButton>
        </div>
      </header>

      {open && (
        <div className="grid gap-4 border-t border-admin-border p-4 sm:grid-cols-2 sm:p-5">
          <Field label="Title">
            <TextInput value={form.title} onChange={(e) => set("title", e.target.value)} />
          </Field>
          <Field label="Slug (URL)">
            <TextInput value={form.slug} onChange={(e) => set("slug", e.target.value)} />
          </Field>
          <Field label="Category">
            <SelectInput value={form.category_id ?? ""} onChange={(e) => set("category_id", e.target.value || null)}>
              <option value="">— None —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.parent_id ? "— " : ""}
                  {c.name}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Badge (optional)">
            <TextInput value={form.badge ?? ""} onChange={(e) => set("badge", e.target.value)} />
          </Field>
          <Field label="Price">
            <TextInput
              type="number"
              value={form.price ?? ""}
              onChange={(e) => set("price", e.target.value === "" ? null : Number(e.target.value))}
            />
          </Field>
          <Field label="Old price (optional)">
            <TextInput
              type="number"
              value={form.old_price ?? ""}
              onChange={(e) => set("old_price", e.target.value === "" ? null : Number(e.target.value))}
            />
          </Field>
          <Field label="Currency">
            <TextInput value={form.currency} onChange={(e) => set("currency", e.target.value)} />
          </Field>
          <Field label="Delivery time">
            <TextInput value={form.delivery_time ?? ""} onChange={(e) => set("delivery_time", e.target.value)} />
          </Field>
          <Field label="Price note">
            <TextInput value={form.price_note ?? ""} onChange={(e) => set("price_note", e.target.value)} />
          </Field>
          <Field label="Custom contact link" hint="খালি রাখলে সাইট সেটিংসের WhatsApp ব্যবহার হবে।">
            <TextInput value={form.contact_url ?? ""} onChange={(e) => set("contact_url", e.target.value)} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Images" hint="প্রতি লাইনে একটি ছবির লিংক (Cloudflare R2 public URL)।">
              <TextArea value={imagesText} onChange={(e) => setImagesText(e.target.value)} />
            </Field>
            <div className="mt-3 max-w-md">
              <ImageField
                label="Add image from device"
                value=""
                onChange={(url) => setImagesText((current) => [current.trim(), url].filter(Boolean).join("\n"))}
                hint="Product card: 1200×900 px (4:3), max 10MB। Upload শেষ হলে URL উপরের image list-এ যোগ হবে।"
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <Field label="Short description">
              <TextArea rows={2} value={form.short_description ?? ""} onChange={(e) => set("short_description", e.target.value)} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Description">
              <TextArea rows={5} value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Additional information">
              <TextArea rows={3} value={form.additional_info ?? ""} onChange={(e) => set("additional_info", e.target.value)} />
            </Field>
          </div>
          <Field label="Sort order">
            <TextInput type="number" value={form.sort_order} onChange={(e) => set("sort_order", Number(e.target.value))} />
          </Field>
          <div className="flex items-center gap-6">
            <Toggle checked={form.is_active} onChange={(v) => set("is_active", v)} label="সক্রিয়" />
            <Toggle checked={form.is_featured} onChange={(v) => set("is_featured", v)} label="Featured" />
          </div>
        </div>
      )}
    </section>
  );
}
