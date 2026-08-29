import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  AdminCard,
  Field,
  GhostButton,
  ListRow,
  PrimaryButton,
  TextArea,
  TextInput,
  Toggle,
} from "@/components/admin/ui";
import { supabase } from "@/integrations/supabase/client";
import { pagesQuery, type Page } from "@/lib/site-data";

export const Route = createFileRoute("/admin/pages")({
  component: PagesAdmin,
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function PagesAdmin() {
  const queryClient = useQueryClient();
  const { data: pages } = useQuery(pagesQuery);
  const [title, setTitle] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["pages"] });

  const list = pages ?? [];
  const selected = list.find((p) => p.id === selectedId) ?? null;

  const create = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase
        .from("pages")
        .insert({ title, slug: slugify(title) || `page-${Date.now()}`, sort_order: list.length + 1 })
        .select("id")
        .single();
      if (error) throw error;
      return data?.id as string | undefined;
    },
    onSuccess: (id) => {
      setTitle("");
      if (id) setSelectedId(id);
      toast.success("পেজ যোগ হয়েছে");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const update = useMutation({
    mutationFn: async (page: Page) => {
      const { id, created_at, updated_at, ...rest } = page;
      void created_at;
      void updated_at;
      const { error } = await supabase.from("pages").update(rest).eq("id", id);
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
      const { error } = await supabase.from("pages").delete().eq("id", id);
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
        <h1 className="font-admin-display text-2xl font-bold text-admin-workspace-foreground">Pages</h1>
        <p className="mt-1 text-sm text-admin-muted">বাম দিকের তালিকা থেকে page বেছে নিয়ে ডান পাশে সম্পাদনা করুন।</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:items-start">
        <AdminCard title={`Pages (${list.length})`}>
          <div className="space-y-3">
            <div className="flex gap-2">
              <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="যেমন: Refund Policy" />
              <PrimaryButton onClick={() => create.mutate()} disabled={!title.trim() || create.isPending}>
                <Plus className="size-4" />
              </PrimaryButton>
            </div>
            <div className="max-h-[60vh] overflow-y-auto rounded-lg border border-admin-border">
              {list.length === 0 && <p className="p-4 text-sm text-admin-muted">কোনো page নেই।</p>}
              {list.map((p) => (
                <ListRow
                  key={p.id}
                  title={p.title}
                  meta={`/${p.slug}${p.is_active ? "" : " • inactive"}`}
                  active={p.id === selectedId}
                  onSelect={() => setSelectedId(p.id)}
                  onDelete={() => remove.mutate(p.id)}
                />
              ))}
            </div>
          </div>
        </AdminCard>

        {selected ? (
          <PageEditor
            key={selected.id}
            page={selected}
            onSave={(p) => update.mutate(p)}
            onDelete={() => remove.mutate(selected.id)}
          />
        ) : (
          <AdminCard title="Editor">
            <p className="text-sm text-admin-muted">একটি page বেছে নিন।</p>
          </AdminCard>
        )}
      </div>
    </div>
  );
}

function PageEditor({ page, onSave, onDelete }: { page: Page; onSave: (p: Page) => void; onDelete: () => void }) {
  const [form, setForm] = useState(page);
  useEffect(() => setForm(page), [page]);
  const set = <K extends keyof Page>(k: K, v: Page[K]) => setForm({ ...form, [k]: v });

  return (
    <AdminCard
      title={form.title}
      action={
        <>
          <GhostButton onClick={onDelete}>Delete</GhostButton>
          <PrimaryButton onClick={() => onSave(form)}>Save</PrimaryButton>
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
        <div className="sm:col-span-2">
          <Field label="Content">
            <TextArea rows={16} value={form.content ?? ""} onChange={(e) => set("content", e.target.value)} />
          </Field>
        </div>
        <Field label="Sort order">
          <TextInput type="number" value={form.sort_order} onChange={(e) => set("sort_order", Number(e.target.value))} />
        </Field>
        <div className="flex items-end">
          <Toggle checked={form.is_active} onChange={(v) => set("is_active", v)} label="সক্রিয়" />
        </div>
      </div>
    </AdminCard>
  );
}
