import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ChevronDown,
  FileText,
  HelpCircle,
  Info,
  Mail,
  MessageCircle,
  RotateCcw,
  ScrollText,
  ShieldCheck,
} from "lucide-react";

import { SiteLayout } from "@/components/site/SiteLayout";
import { RichContent, parseFaq } from "@/components/site/RichContent";
import { contactHref, pagesQuery, settingsQuery } from "@/lib/site-data";
import { useSitePreferences } from "@/lib/site-preferences";
import { useAutoTranslate } from "@/lib/auto-translate";

const ICONS: Record<string, typeof Info> = {
  about: Info,
  "privacy-policy": ShieldCheck,
  "terms-of-service": ScrollText,
  disclaimer: FileText,
  faq: HelpCircle,
  "refund-policy": RotateCcw,
};

export const Route = createFileRoute("/page/$slug")({
  head: ({ params }) => {
    const name = params.slug.replace(/-/g, " ");
    return {
      meta: [
        { title: `${name} — Safe Service` },
        { name: "description", content: `Safe Service এর ${name} সম্পর্কিত তথ্য ও নীতিমালা।` },
        { property: "og:title", content: `${name} — Safe Service` },
        { property: "og:description", content: `Safe Service এর ${name} পেজ।` },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: StaticPage,
});

function FaqList({ content, tr }: { content: string; tr: (v: string) => string }) {
  const items = useMemo(() => parseFaq(content), [content]);
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div
            key={i}
            className={`overflow-hidden rounded-2xl border transition-colors ${
              isOpen ? "border-primary/40 bg-card" : "border-border bg-card/60 hover:border-primary/25"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center gap-3 px-4 py-4 text-start sm:px-5"
            >
              <span
                className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                  isOpen ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                }`}
              >
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 text-sm font-semibold leading-snug text-foreground sm:text-[15px]">
                {tr(item.question)}
              </span>
              <ChevronDown
                className={`size-4 shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-180 text-primary" : ""}`}
              />
            </button>
            <div className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden">
                <p className="px-4 pb-4 ps-14 text-sm leading-relaxed text-muted-foreground sm:px-5 sm:ps-[4.25rem]">
                  {tr(item.answer)}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function StaticPage() {
  const { slug } = Route.useParams();
  const { data: pages, isLoading } = useQuery(pagesQuery);
  const { data: settings } = useQuery(settingsQuery);
  const page = (pages ?? []).find((p) => p.slug === slug);
  const { t } = useSitePreferences();
  const { tr } = useAutoTranslate();
  const Icon = ICONS[slug] ?? FileText;
  const others = (pages ?? []).filter((p) => p.slug !== slug);

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Header */}
        <header className="overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/12 via-card to-card p-6 sm:p-9">
          <span className="grid size-12 place-items-center rounded-2xl bg-primary/15 text-primary">
            <Icon className="size-6" />
          </span>
          <h1 className="mt-4 break-words font-display text-2xl font-bold sm:text-3xl lg:text-4xl">
            {page ? tr(page.title) : slug.replace(/-/g, " ")}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{tr(settings?.site_name ?? "Safe Service")}</p>
        </header>

        {/* Body */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
          <section className="rounded-3xl border border-border bg-card/60 p-5 sm:p-7">
            {page?.content ? (
              slug === "faq" ? (
                <FaqList content={page.content} tr={tr} />
              ) : (
                <RichContent content={page.content} translate={tr} />
              )
            ) : (
              <p className="text-sm text-muted-foreground">{isLoading ? t("loading") : t("pageEmpty")}</p>
            )}
          </section>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-3xl border border-border bg-card/60 p-5">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("getInTouch")}</h2>
              <div className="mt-3 space-y-2">
                {settings?.contact_whatsapp && (
                  <a
                    href={contactHref(settings)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    <MessageCircle className="size-4" /> WhatsApp
                  </a>
                )}
                {settings?.contact_email && (
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 text-sm font-medium text-foreground/85 transition-colors hover:border-primary/50"
                  >
                    <Mail className="size-4 text-primary" /> <span className="break-all">{settings.contact_email}</span>
                  </a>
                )}
              </div>
            </div>

            {others.length > 0 && (
              <div className="rounded-3xl border border-border bg-card/60 p-5">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("information")}</h2>
                <ul className="mt-3 space-y-1.5">
                  {others.map((p) => (
                    <li key={p.id}>
                      <Link
                        to="/page/$slug"
                        params={{ slug: p.slug }}
                        className="block rounded-lg px-2 py-1.5 text-sm text-foreground/80 transition-colors hover:bg-secondary hover:text-primary"
                      >
                        {tr(p.title)}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      to="/contact"
                      className="block rounded-lg px-2 py-1.5 text-sm text-foreground/80 transition-colors hover:bg-secondary hover:text-primary"
                    >
                      {t("contactFooter")}
                    </Link>
                  </li>
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>
    </SiteLayout>
  );
}
