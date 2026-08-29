import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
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
import { categoriesQuery, type Category } from "@/lib/site-data";

export const Route = createFileRoute("/admin/categories")({
  component: CategoriesAdmin,
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0980-\u09ff]+/g, "-")
    .replace(/^-|-$/g, "");
}

function CategoriesAdmin() {
  const queryClient = useQueryClient();
  const { data: categories } = useQuery(categoriesQuery);
  const [name, setName] = useState("");
  const [parent, setParent] = useState("");
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["categories"] });

  const create = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("categories").insert({
        name,
        slug: slugify(name) || `category-${Date.now()}`,
        parent_id: parent || null,
        sort_order: (categories?.length ?? 0) + 1,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setName("");
      setParent("");
      toast.success("ক্যাটাগরি যোগ হয়েছে");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const update = useMutation({
    mutationFn: async (category: Category) => {
      const { id, created_at, updated_at, ...rest } = category;
      void created_at;
      void updated_at;
      const { error } = await supabase.from("categories").update(rest).eq("id", id);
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
      const { error } = await supabase.from("categories").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("মুছে ফেলা হয়েছে");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const parents = (categories ?? []).filter((c) => !c.parent_id);

  return (
    <div className="space-y-6">
      <div><h1 className="font-admin-display text-2xl font-bold">Categories</h1><p className="mt-1 text-sm text-admin-muted">Navigation category ও sub-category গুছিয়ে রাখুন।</p></div>

      <AdminCard title="Add category">
        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Field label="Name">
            <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="যেমন: Subscriptions" />
          </Field>
          <Field label="Parent (sub-category হলে)">
            <SelectInput value={parent} onChange={(e) => setParent(e.target.value)}>
              <option value="">— Top level —</option>
              {parents.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </SelectInput>
          </Field>
          <PrimaryButton onClick={() => create.mutate()} disabled={!name.trim() || create.isPending}>
            <Plus className="size-4" /> Add
          </PrimaryButton>
        </div>
      </AdminCard>

      {parents.map((parentCat) => {
        const children = (categories ?? []).filter((c) => c.parent_id === parentCat.id);
        return (
          <div key={parentCat.id} className="space-y-4">
            <div className="flex items-center gap-3">
              <h2 className="font-admin-display text-sm font-bold uppercase tracking-wide text-admin-muted">
                {parentCat.name}
              </h2>
              <span className="h-px flex-1 bg-admin-border" />
              <span className="text-[11px] font-semibold text-admin-muted">{children.length} sub-category</span>
            </div>

            <CategoryEditor
              category={parentCat}
              allParents={parents}
              onSave={(c) => update.mutate(c)}
              onDelete={() => remove.mutate(parentCat.id)}
            />

            {children.length > 0 && (
              <div className="grid gap-4">
                {children.map((child) => (
                  <CategoryEditor
                    key={child.id}
                    category={child}
                    allParents={parents}
                    onSave={(c) => update.mutate(c)}
                    onDelete={() => remove.mutate(child.id)}
                    isChild
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function CategoryEditor({
  category,
  allParents,
  onSave,
  onDelete,
  isChild = false,
}: {
  category: Category;
  allParents: Category[];
  onSave: (c: Category) => void;
  onDelete: () => void;
  isChild?: boolean;
}) {
  const [form, setForm] = useState(category);
  useEffect(() => setForm(category), [category]);
  const set = <K extends keyof Category>(k: K, v: Category[K]) => setForm({ ...form, [k]: v });

  return (
    <AdminCard
      title={isChild ? `↳ ${form.name}` : form.name}
      action={
        <>
          <GhostButton onClick={onDelete} aria-label="Delete" className="px-2.5">
            <Trash2 className="size-4" />
          </GhostButton>
          <PrimaryButton onClick={() => onSave(form)}>Save</PrimaryButton>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name">
          <TextInput value={form.name} onChange={(e) => set("name", e.target.value)} />
        </Field>
        <Field label="Slug (URL)">
          <TextInput value={form.slug} onChange={(e) => set("slug", e.target.value)} />
        </Field>
        <Field label="Parent">
          <SelectInput value={form.parent_id ?? ""} onChange={(e) => set("parent_id", e.target.value || null)}>
            <option value="">— Top level —</option>
            {allParents
              .filter((p) => p.id !== form.id)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
          </SelectInput>
        </Field>
        <Field label="Sort order">
          <TextInput type="number" value={form.sort_order} onChange={(e) => set("sort_order", Number(e.target.value))} />
        </Field>
        <ImageField label="Image" value={form.image_url ?? ""} onChange={(v) => set("image_url", v)} hint="Category banner: 1920×1080 px (16:9), max 10MB" />
        <Field label="Description">
          <TextArea rows={2} value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} />
        </Field>
        <div className="flex items-center gap-6">
          <Toggle checked={form.is_active} onChange={(v) => set("is_active", v)} label="সক্রিয়" />
          <Toggle checked={form.show_in_menu} onChange={(v) => set("show_in_menu", v)} label="মেনুতে দেখান" />
        </div>
      </div>
    </AdminCard>
  );
}
