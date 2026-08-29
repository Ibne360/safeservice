import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AdminCard, Field, ImageField, PrimaryButton, TextArea, TextInput, Toggle } from "@/components/admin/ui";
import { supabase } from "@/integrations/supabase/client";
import { settingsQuery, type SiteSettings } from "@/lib/site-data";

export const Route = createFileRoute("/admin/")({
  component: SettingsPage,
});

type Form = Partial<SiteSettings>;

function SettingsPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery(settingsQuery);
  const [form, setForm] = useState<Form>({});

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const set = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("site_settings").upsert({ ...form, id: "main" });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("সেটিংস সেভ হয়েছে");
      queryClient.invalidateQueries({ queryKey: ["site_settings"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold">Site settings</h1>

      <AdminCard title="Brand">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Site name">
            <TextInput value={form.site_name ?? ""} onChange={(e) => set("site_name", e.target.value)} />
          </Field>
          <Field label="Logo text">
            <TextInput value={form.logo_text ?? ""} onChange={(e) => set("logo_text", e.target.value)} />
          </Field>
          <ImageField label="Logo image" value={form.logo_url ?? ""} onChange={(v) => set("logo_url", v)} />
          <ImageField label="Favicon" value={form.favicon_url ?? ""} onChange={(v) => set("favicon_url", v)} />
        </div>
      </AdminCard>

      <AdminCard title="Announcement bar">
        <div className="space-y-4">
          <Toggle
            checked={form.announcement_enabled ?? false}
            onChange={(v) => set("announcement_enabled", v)}
            label="অ্যানাউন্সমেন্ট বার দেখান"
          />
          <Field label="Text">
            <TextInput
              value={form.announcement_text ?? ""}
              onChange={(e) => set("announcement_text", e.target.value)}
            />
          </Field>
          <Field label="Link (optional)">
            <TextInput
              value={form.announcement_link ?? ""}
              onChange={(e) => set("announcement_link", e.target.value)}
            />
          </Field>
        </div>
      </AdminCard>

      <AdminCard title="Contact">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="WhatsApp number" hint="আন্তর্জাতিক ফরম্যাটে, যেমন +8801700000000">
            <TextInput value={form.contact_whatsapp ?? ""} onChange={(e) => set("contact_whatsapp", e.target.value)} />
          </Field>
          <Field label="Telegram">
            <TextInput value={form.contact_telegram ?? ""} onChange={(e) => set("contact_telegram", e.target.value)} />
          </Field>
          <Field label="Email">
            <TextInput value={form.contact_email ?? ""} onChange={(e) => set("contact_email", e.target.value)} />
          </Field>
          <Field label="Phone">
            <TextInput value={form.contact_phone ?? ""} onChange={(e) => set("contact_phone", e.target.value)} />
          </Field>
          <Field label="Address">
            <TextInput value={form.contact_address ?? ""} onChange={(e) => set("contact_address", e.target.value)} />
          </Field>
          <Field label="Facebook URL">
            <TextInput value={form.facebook_url ?? ""} onChange={(e) => set("facebook_url", e.target.value)} />
          </Field>
        </div>
      </AdminCard>

      <AdminCard title="Footer">
        <div className="space-y-4">
          <Field label="About text">
            <TextArea value={form.footer_about ?? ""} onChange={(e) => set("footer_about", e.target.value)} />
          </Field>
          <Field label="Copyright">
            <TextInput value={form.copyright_text ?? ""} onChange={(e) => set("copyright_text", e.target.value)} />
          </Field>
        </div>
      </AdminCard>

      <PrimaryButton onClick={() => save.mutate()} disabled={save.isPending}>
        {save.isPending ? "সেভ হচ্ছে..." : "Save settings"}
      </PrimaryButton>
    </div>
  );
}
