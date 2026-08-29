import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AdminCard, Field, GhostButton, ImageField, PrimaryButton, TextInput, Toggle } from "@/components/admin/ui";
import { supabase } from "@/integrations/supabase/client";
import { bannersQuery, type Banner } from "@/lib/site-data";

export const Route = createFileRoute("/admin/banners")({
  component: BannersAdmin,
});

function BannersAdmin() {
  const queryClient = useQueryClient();
  const { data: banners } = useQuery(bannersQuery);
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["banners"] });

  const create = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("banners").insert({ title: "New banner", sort_order: (banners?.length ?? 0) + 1 });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("ব্যানার যোগ হয়েছে");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const update = useMutation({
    mutationFn: async (banner: Banner) => {
      const { id, created_at, updated_at, ...rest } = banner;
      void created_at;
      void updated_at;
      const { error } = await supabase.from("banners").update(rest).eq("id", id);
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
      const { error } = await supabase.from("banners").delete().eq("id", id);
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
      <div className="flex items-center justify-between">
        <div><h1 className="font-admin-display text-2xl font-bold">Hero banners</h1><p className="mt-1 text-sm text-admin-muted">Homepage promotion slides ও action button পরিচালনা করুন।</p></div>
        <PrimaryButton onClick={() => create.mutate()}>
          <Plus className="size-4" /> Add banner
        </PrimaryButton>
      </div>

      {(banners ?? []).map((banner) => (
        <BannerEditor
          key={banner.id}
          banner={banner}
          onSave={(b) => update.mutate(b)}
          onDelete={() => remove.mutate(banner.id)}
        />
      ))}
      {(banners ?? []).length === 0 && <p className="text-sm text-muted-foreground">কোনো ব্যানার নেই।</p>}
    </div>
  );
}

function BannerEditor({
  banner,
  onSave,
  onDelete,
}: {
  banner: Banner;
  onSave: (b: Banner) => void;
  onDelete: () => void;
}) {
  const [form, setForm] = useStateForm(banner);
  const set = <K extends keyof Banner>(k: K, v: Banner[K]) => setForm({ ...form, [k]: v });

  return (
    <AdminCard
      title={form.title || "Untitled banner"}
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
          <TextInput value={form.title ?? ""} onChange={(e) => set("title", e.target.value)} />
        </Field>
        <Field label="Subtitle">
          <TextInput value={form.subtitle ?? ""} onChange={(e) => set("subtitle", e.target.value)} />
        </Field>
        <ImageField label="Image" value={form.image_url ?? ""} onChange={(v) => set("image_url", v)} hint="Hero banner: 1920×1080 px (16:9), max 10MB" />
        <ImageField label="Mobile image" value={form.mobile_image_url ?? ""} onChange={(v) => set("mobile_image_url", v)} hint="Mobile hero: 640×960 px (9:16 portrait), max 10MB" />
        <Field label="Button 1 label">
          <TextInput value={form.primary_button_label ?? ""} onChange={(e) => set("primary_button_label", e.target.value)} />
        </Field>
        <Field label="Button 1 link">
          <TextInput value={form.primary_button_url ?? ""} onChange={(e) => set("primary_button_url", e.target.value)} />
        </Field>
        <Field label="Button 2 label">
          <TextInput
            value={form.secondary_button_label ?? ""}
            onChange={(e) => set("secondary_button_label", e.target.value)}
          />
        </Field>
        <Field label="Button 2 link">
          <TextInput
            value={form.secondary_button_url ?? ""}
            onChange={(e) => set("secondary_button_url", e.target.value)}
          />
        </Field>
        <Field label="Sort order">
          <TextInput
            type="number"
            value={form.sort_order}
            onChange={(e) => set("sort_order", Number(e.target.value))}
          />
        </Field>
        <div className="flex items-end">
          <Toggle checked={form.is_active} onChange={(v) => set("is_active", v)} label="সক্রিয়" />
        </div>
      </div>
    </AdminCard>
  );
}

function useStateForm<T>(initial: T) {
  const [form, setForm] = useState<T>(initial);
  useEffect(() => setForm(initial), [initial]);
  return [form, setForm] as const;
}
