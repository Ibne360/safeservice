import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AdminCard, Field, GhostButton, PrimaryButton, TextArea, TextInput, Toggle } from "@/components/admin/ui";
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
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["pages"] });

  const create = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("pages").insert({
        title,
        slug: slugify(title) || `page-${Date.now()}`,
        sort_order: (pages?.length ?? 0) + 1,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setTitle("");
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
      toast.success("মুছে ফেলা হয়েছে");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div><h1 className="font-admin-display text-2xl font-bold">Pages</h1><p className="mt-1 text-sm text-admin-muted">Policy, FAQ ও informational page content সম্পাদনা করুন।</p></div>

      <AdminCard title="Add page">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-56 flex-1">
            <Field label="Title">
              <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="যেমন: Refund Policy" />
            </Field>
          </div>
          <PrimaryButton onClick={() => create.mutate()} disabled={!title.trim() || create.isPending}>
            <Plus className="size-4" /> Add
          </PrimaryButton>
        </div>
      </AdminCard>

      {(pages ?? []).map((page) => (
        <PageEditor key={page.id} page={page} onSave={(p) => update.mutate(p)} onDelete={() => remove.mutate(page.id)} />
      ))}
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
        <div className="flex gap-2">
          <GhostButton onClick={onDelete}>
            <Trash2 className="size-4" />
          </GhostButton>
          <PrimaryButton onClick={() => onSave(form)}>Save</PrimaryButton>
        </div>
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
            <TextArea rows={8} value={form.content ?? ""} onChange={(e) => set("content", e.target.value)} />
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
