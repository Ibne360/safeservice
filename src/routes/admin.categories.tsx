import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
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
  const [tab, setTab] = useState<string>("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["categories"] });

  const cats = categories ?? [];
  const parents = cats.filter((c) => !c.parent_id);
  const activeParentId = tab || parents[0]?.id || "";
  const activeParent = parents.find((p) => p.id === activeParentId) ?? null;
  const children = cats.filter((c) => c.parent_id === activeParentId);

  const create = useMutation({
    mutationFn: async (asChild: boolean) => {
      const { data, error } = await supabase
        .from("categories")
        .insert({
          name,
          slug: slugify(name) || `category-${Date.now()}`,
          parent_id: asChild ? activeParentId || null : null,
          sort_order: cats.length + 1,
        })
        .select("id")
        .single();
      if (error) throw error;
      return data?.id as string | undefined;
    },
    onSuccess: (id) => {
      setName("");
      if (id) setSelectedId(id);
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
      setSelectedId(null);
      toast.success("মুছে ফেলা হয়েছে");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const selected = cats.find((c) => c.id === selectedId) ?? activeParent;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-admin-display text-2xl font-bold text-admin-workspace-foreground">Categories</h1>
        <p className="mt-1 text-sm text-admin-muted">উপরের ট্যাব থেকে main category, নিচের তালিকা থেকে sub-category সম্পাদনা করুন।</p>
      </div>

      <AdminTabs
        tabs={parents.map((p) => ({
          id: p.id,
          label: p.name,
          count: cats.filter((c) => c.parent_id === p.id).length,
        }))}
        value={activeParentId}
        onChange={(id) => {
          setTab(id);
          setSelectedId(id);
        }}
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:items-start">
        <AdminCard title="Structure">
          <div className="space-y-3">
            <div className="max-h-[50vh] overflow-y-auto rounded-lg border border-admin-border">
              {activeParent && (
                <ListRow
                  title={activeParent.name}
                  meta="Main category"
                  active={selected?.id === activeParent.id}
                  onSelect={() => setSelectedId(activeParent.id)}
                  onDelete={() => remove.mutate(activeParent.id)}
                />
              )}
              {children.map((child) => (
                <ListRow
                  key={child.id}
                  title={`↳ ${child.name}`}
                  meta="Sub-category"
                  active={selected?.id === child.id}
                  onSelect={() => setSelectedId(child.id)}
                  onDelete={() => remove.mutate(child.id)}
                />
              ))}
              {!activeParent && <p className="p-4 text-sm text-admin-muted">কোনো category নেই।</p>}
            </div>

            <Field label="নতুন category নাম">
              <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="যেমন: Subscriptions" />
            </Field>
            <div className="flex flex-wrap gap-2">
              <PrimaryButton onClick={() => create.mutate(true)} disabled={!name.trim() || !activeParentId || create.isPending}>
                <Plus className="size-4" /> Sub-category
              </PrimaryButton>
              <GhostButton onClick={() => create.mutate(false)} disabled={!name.trim() || create.isPending}>
                <Plus className="size-4" /> Main category
              </GhostButton>
            </div>
          </div>
        </AdminCard>

        {selected ? (
          <CategoryEditor
            key={selected.id}
            category={selected}
            allParents={parents}
            onSave={(c) => update.mutate(c)}
            onDelete={() => remove.mutate(selected.id)}
          />
        ) : (
          <AdminCard title="Editor">
            <p className="text-sm text-admin-muted">একটি category বেছে নিন।</p>
          </AdminCard>
        )}
      </div>
    </div>
  );
}

function CategoryEditor({
  category,
  allParents,
  onSave,
  onDelete,
}: {
  category: Category;
  allParents: Category[];
  onSave: (c: Category) => void;
  onDelete: () => void;
}) {
  const [form, setForm] = useState(category);
  useEffect(() => setForm(category), [category]);
  const set = <K extends keyof Category>(k: K, v: Category[K]) => setForm({ ...form, [k]: v });

  return (
    <AdminCard
      title={form.name}
      action={
        <>
          <GhostButton onClick={onDelete}>Delete</GhostButton>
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
        <ImageField
          label="Image"
          value={form.image_url ?? ""}
          onChange={(v) => set("image_url", v)}
          hint="Category banner: 1920×1080 px (16:9), max 10MB"
        />
        <Field label="Description">
          <TextArea rows={2} value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} />
        </Field>
        <div className="flex items-center gap-6 sm:col-span-2">
          <Toggle checked={form.is_active} onChange={(v) => set("is_active", v)} label="সক্রিয়" />
          <Toggle checked={form.show_in_menu} onChange={(v) => set("show_in_menu", v)} label="মেনুতে দেখান" />
        </div>
      </div>
    </AdminCard>
  );
}
