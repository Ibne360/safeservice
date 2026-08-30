import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";

import { SiteLayout } from "@/components/site/SiteLayout";
import { contactHref, settingsQuery } from "@/lib/site-data";
import { useSitePreferences } from "@/lib/site-preferences";
import { useAutoTranslate } from "@/lib/auto-translate";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Safe Service" },
      {
        name: "description",
        content: "Safe Service এর সাথে WhatsApp, Telegram, ইমেইল বা ফোনে যোগাযোগ করুন — অর্ডার ও সাপোর্টের জন্য।",
      },
      { property: "og:title", content: "Contact — Safe Service" },
      { property: "og:description", content: "অর্ডার ও সাপোর্টের জন্য সরাসরি যোগাযোগ করুন।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { data: settings } = useQuery(settingsQuery);
  const { t } = useSitePreferences();
  const { tr } = useAutoTranslate();

  const channels = [
    settings?.contact_whatsapp && {
      icon: MessageCircle,
      label: "WhatsApp",
      value: settings.contact_whatsapp,
      href: contactHref(settings),
    },
    settings?.contact_telegram && {
      icon: Send,
      label: "Telegram",
      value: settings.contact_telegram,
      href: `https://t.me/${settings.contact_telegram.replace(/^@/, "").replace("https://t.me/", "")}`,
    },
    settings?.contact_email && {
      icon: Mail,
      label: "Email",
      value: settings.contact_email,
      href: `mailto:${settings.contact_email}`,
    },
    settings?.contact_phone && {
      icon: Phone,
      label: "Phone",
      value: settings.contact_phone,
      href: `tel:${settings.contact_phone}`,
    },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href: string }[];

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">{t("contactTitle")}</h1>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground">
          {t("contactIntro")}
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {channels.map((c) => (
            <a
              key={c.label}
              href={c.href}
              target="_blank"
              rel="noreferrer"
              className="flex min-w-0 items-center gap-4 rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-secondary">
                <c.icon className="size-5 text-primary" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{c.label}</span>
                <span className="block break-all text-sm text-muted-foreground">{c.value}</span>
              </span>
            </a>
          ))}
        </div>

        {settings?.contact_address && (
          <p className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4 text-primary" /> {tr(settings.contact_address)}
          </p>
        )}
      </div>
    </SiteLayout>
  );
}
