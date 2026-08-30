import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Clock, Mail, MapPin, MessageCircle, Phone, Send, ShieldCheck, Zap } from "lucide-react";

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
        content: "Safe Service এর সাথে WhatsApp বা ইমেইলে যোগাযোগ করুন — অর্ডার ও সাপোর্টের জন্য।",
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

  const whatsapp = settings?.contact_whatsapp;
  const email = settings?.contact_email;

  const secondary = [
    settings?.contact_telegram && {
      icon: Send,
      label: "Telegram",
      value: settings.contact_telegram,
      href: `https://t.me/${settings.contact_telegram.replace(/^@/, "").replace("https://t.me/", "")}`,
    },
    settings?.contact_phone && {
      icon: Phone,
      label: "Phone",
      value: settings.contact_phone,
      href: `tel:${settings.contact_phone.replace(/\s/g, "")}`,
    },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href: string }[];

  const perks = [
    { icon: Zap, title: t("fast"), text: t("fastText") },
    { icon: ShieldCheck, title: t("warranty"), text: t("warrantyText") },
    { icon: Clock, title: t("support"), text: t("supportText") },
  ];

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/12 via-card to-card p-6 text-center sm:p-10">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/15 text-primary">
            <MessageCircle className="size-6" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold sm:text-3xl lg:text-4xl">{t("contactTitle")}</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{t("contactIntro")}</p>
        </header>

        {/* Primary channels */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {whatsapp && (
            <a
              href={contactHref(settings)}
              target="_blank"
              rel="noreferrer"
              className="group relative overflow-hidden rounded-3xl border border-primary/40 bg-gradient-to-br from-primary/15 via-card to-card p-6 transition-all hover:border-primary/70 hover:shadow-lg"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
                <MessageCircle className="size-6" />
              </span>
              <h2 className="mt-4 font-display text-lg font-semibold">WhatsApp</h2>
              <p className="mt-1 break-all text-sm text-muted-foreground">{whatsapp}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                {t("messageOrder")} →
              </span>
            </a>
          )}

          {email && (
            <a
              href={`mailto:${email}`}
              className="group relative overflow-hidden rounded-3xl border border-border bg-card p-6 transition-all hover:border-primary/50 hover:shadow-lg"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
                <Mail className="size-6" />
              </span>
              <h2 className="mt-4 font-display text-lg font-semibold">Email</h2>
              <p className="mt-1 break-all text-sm text-muted-foreground">{email}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                {t("contact")} →
              </span>
            </a>
          )}
        </div>

        {secondary.length > 0 && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {secondary.map((c) => (
              <a
                key={c.label}
                href={c.href}
                target="_blank"
                rel="noreferrer"
                className="flex min-w-0 items-center gap-4 rounded-2xl border border-border bg-card/60 p-4 transition-colors hover:border-primary/50"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary">
                  <c.icon className="size-5 text-primary" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{c.label}</span>
                  <span className="block break-all text-sm text-muted-foreground">{c.value}</span>
                </span>
              </a>
            ))}
          </div>
        )}

        {/* Perks */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {perks.map((p) => (
            <div key={p.title} className="rounded-2xl border border-border bg-card/60 p-4">
              <p.icon className="size-5 text-primary" />
              <h3 className="mt-3 text-sm font-semibold">{p.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{p.text}</p>
            </div>
          ))}
        </div>

        {settings?.contact_address && (
          <p className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4 text-primary" /> {tr(settings.contact_address)}
          </p>
        )}
      </div>
    </SiteLayout>
  );
}
