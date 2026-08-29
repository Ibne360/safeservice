import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import {
  AdminCard,
  AdminTabs,
  Field,
  GhostButton,
  ImageField,
  ListRow,
  PrimaryButton,
  SelectInput,
  TextArea,
  TextInput,
  Toggle,
} from "@/components/admin/ui";
import { supabase } from "@/integrations/supabase/client";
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
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["products"] });

  const cats = categories ?? [];
  const parents = cats.filter((c) => !c.parent_id);
  const catById = useMemo(() => new Map(cats.map((c) => [c.id, c])), [cats]);

  function groupOf(product: Product) {
    const cat = product.category_id ? catById.get(product.category_id) : undefined;
    if (!cat) return "none";
    return cat.parent_id ?? cat.id;
  }

  const all = products ?? [];
  const tabs = [
    { id: "all", label: "সব", count: all.length },
    ...parents.map((p) => ({ id: p.id, label: p.name, count: all.filter((x) => groupOf(x) === p.id).length })),
    { id: "none", label: "Uncategorized", count: all.filter((x) => groupOf(x) === "none").length },
  ];

  const filtered = all.filter((p) => {
    if (tab !== "all" && groupOf(p) !== tab) return false;
    if (search.trim() && !p.title.toLowerCase().includes(search.trim().toLowerCase())) return false;
    return true;
  });

  const selected = all.find((p) => p.id === selectedId) ?? null;

  const create = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .insert({
          title,
          slug: `${slugify(title) || "service"}-${Math.random().toString(36).slice(2, 6)}`,
          category_id: tab !== "all" && tab !== "none" ? tab : null,
          sort_order: (products?.length ?? 0) + 1,
        })
        .select("id")
        .single();
      if (error) throw error;
      return data?.id as string | undefined;
    },
    onSuccess: (id) => {
      setTitle("");
      if (id) setSelectedId(id);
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
      setSelectedId(null);
      toast.success("মুছে ফেলা হয়েছে");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-admin-display text-2xl font-bold text-admin-workspace-foreground">Services</h1>
        <p className="mt-1 text-sm text-admin-muted">ক্যাটাগরি ট্যাব থেকে বেছে নিন, বামের তালিকা থেকে একটি service সম্পাদনা করুন।</p>
      </div>

      <AdminTabs tabs={tabs} value={tab} onChange={setTab} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:items-start">
        <AdminCard title={`তালিকা (${filtered.length})`}>
          <div className="space-y-3">
            <TextInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search service..." />
            <div className="flex gap-2">
              <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="নতুন service নাম" />
              <PrimaryButton onClick={() => create.mutate()} disabled={!title.trim() || create.isPending}>
                <Plus className="size-4" />
              </PrimaryButton>
            </div>
            <div className="max-h-[60vh] overflow-y-auto rounded-lg border border-admin-border">
              {filtered.length === 0 && <p className="p-4 text-sm text-admin-muted">কোনো service নেই।</p>}
              {filtered.map((p) => (
                <ListRow
                  key={p.id}
                  title={p.title}
                  meta={`${p.category_id ? (catById.get(p.category_id)?.name ?? "") : "Uncategorized"}${p.is_active ? "" : " • inactive"}`}
                  active={p.id === selectedId}
                  onSelect={() => setSelectedId(p.id)}
                  onDelete={() => remove.mutate(p.id)}
                />
              ))}
            </div>
          </div>
        </AdminCard>

        {selected ? (
          <ProductEditor
            key={selected.id}
            product={selected}
            categories={cats}
            onSave={(p) => update.mutate(p)}
            onDelete={() => remove.mutate(selected.id)}
          />
        ) : (
          <AdminCard title="Editor">
            <p className="text-sm text-admin-muted">বাম পাশের তালিকা থেকে একটি service বেছে নিন।</p>
          </AdminCard>
        )}
      </div>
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
    <AdminCard
      title={form.title}
      action={
        <>
          <GhostButton onClick={onDelete}>Delete</GhostButton>
          <PrimaryButton onClick={save}>Save</PrimaryButton>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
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
        <Field label="Delivery time">
          <TextInput value={form.delivery_time ?? ""} onChange={(e) => set("delivery_time", e.target.value)} />
        </Field>
        <Field label="Custom contact link" hint="খালি রাখলে সাইট সেটিংসের WhatsApp ব্যবহার হবে।">
          <TextInput value={form.contact_url ?? ""} onChange={(e) => set("contact_url", e.target.value)} />
        </Field>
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
          <Field label="Images" hint="প্রতি লাইনে একটি ছবির লিংক (Cloudflare R2 public URL)।">
            <TextArea value={imagesText} onChange={(e) => setImagesText(e.target.value)} />
          </Field>
          <div className="mt-3 max-w-md">
            <ImageField
              label="Add image from device"
              value=""
              onChange={(url) => setImagesText((current) => [current.trim(), url].filter(Boolean).join("\n"))}
              hint="Product card: 1200×900 px (4:3), max 10MB।"
            />
          </div>
        </div>
        <Field label="Sort order">
          <TextInput type="number" value={form.sort_order} onChange={(e) => set("sort_order", Number(e.target.value))} />
        </Field>
        <div className="flex items-center gap-6">
          <Toggle checked={form.is_active} onChange={(v) => set("is_active", v)} label="সক্রিয়" />
          <Toggle checked={form.is_featured} onChange={(v) => set("is_featured", v)} label="Featured" />
        </div>
        <details className="sm:col-span-2 rounded-lg border border-admin-border p-3">
          <summary className="cursor-pointer text-xs font-semibold text-admin-muted">অতিরিক্ত তথ্য ও pricing (ঐচ্ছিক)</summary>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <Field label="Price">
              <TextInput
                type="number"
                value={form.price ?? ""}
                onChange={(e) => set("price", e.target.value === "" ? null : Number(e.target.value))}
              />
            </Field>
            <Field label="Old price">
              <TextInput
                type="number"
                value={form.old_price ?? ""}
                onChange={(e) => set("old_price", e.target.value === "" ? null : Number(e.target.value))}
              />
            </Field>
            <Field label="Currency">
              <TextInput value={form.currency} onChange={(e) => set("currency", e.target.value)} />
            </Field>
            <Field label="Price note">
              <TextInput value={form.price_note ?? ""} onChange={(e) => set("price_note", e.target.value)} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Additional information">
                <TextArea rows={3} value={form.additional_info ?? ""} onChange={(e) => set("additional_info", e.target.value)} />
              </Field>
            </div>
          </div>
        </details>
      </div>
    </AdminCard>
  );
}
