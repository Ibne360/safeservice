import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";

import { categoriesQuery, contactHref, pagesQuery, settingsQuery } from "@/lib/site-data";
import { useAutoTranslate } from "@/lib/auto-translate";
import { useSitePreferences } from "@/lib/site-preferences";

export function SiteFooter() {
  const { data: settings } = useQuery(settingsQuery);
  const { data: pages } = useQuery(pagesQuery);
  const { data: categories } = useQuery(categoriesQuery);
  const parents = (categories ?? []).filter((c) => !c.parent_id).slice(0, 6);
  const { t } = useSitePreferences();
  const { tr } = useAutoTranslate();

  return (
    <footer className="mt-10 border-t border-border bg-surface/40 sm:mt-16 lg:mt-24">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-x-5 gap-y-8 px-4 pb-24 pt-8 sm:gap-x-10 sm:gap-y-10 sm:px-6 sm:pb-11 sm:pt-11 lg:grid-cols-4 lg:gap-9 lg:pb-14 lg:pt-14">
        {/* Brand — hidden on mobile */}
        <div className="hidden sm:block lg:order-1">
          <h3 className="font-display text-lg font-semibold">{tr(settings?.site_name ?? "Safe Service")}</h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground sm:mt-3">{tr(settings?.footer_about)}</p>
        </div>

        {/* Get in touch — hidden on mobile, right column on tablet */}
        <div className="hidden sm:block lg:order-4">
          <h4 className="text-xs font-semibold uppercase text-muted-foreground sm:text-sm">{t("getInTouch")}</h4>
          <ul className="mt-3 space-y-2.5 text-sm text-foreground/80 sm:mt-4">
            {settings?.contact_whatsapp && (
              <li>
                <a
                  href={contactHref(settings)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-w-0 items-center gap-2 break-all hover:text-primary"
                >
                  <MessageCircle className="size-4 shrink-0 text-primary" /> {settings.contact_whatsapp}
                </a>
              </li>
            )}
            {settings?.contact_telegram && (
              <li className="flex items-center gap-2">
                <Send className="size-4 shrink-0 text-primary" /> {settings.contact_telegram}
              </li>
            )}
            {settings?.contact_email && (
              <li>
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="flex min-w-0 items-center gap-2 break-all hover:text-primary"
                >
                  <Mail className="size-4 shrink-0 text-primary" /> {settings.contact_email}
                </a>
              </li>
            )}
            {settings?.contact_phone && (
              <li className="flex items-center gap-2">
                <Phone className="size-4 shrink-0 text-primary" /> {settings.contact_phone}
              </li>
            )}
            {settings?.contact_address && (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" /> {tr(settings.contact_address)}
              </li>
            )}
          </ul>
        </div>

        <div className="lg:order-2">
          <h4 className="text-xs font-semibold uppercase text-muted-foreground sm:text-sm">{t("servicesFooter")}</h4>
          <ul className="mt-3 space-y-2 text-sm sm:mt-4">
            {parents.map((c) => (
              <li key={c.id}>
                <Link to="/category/$slug" params={{ slug: c.slug }} className="text-foreground/80 hover:text-primary">
                  {tr(c.name)}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/services" className="text-foreground/80 hover:text-primary">
                {t("allServicesFooter")}
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:order-3">
          <h4 className="text-xs font-semibold uppercase text-muted-foreground sm:text-sm">{t("information")}</h4>
          <ul className="mt-3 space-y-2 text-sm sm:mt-4">
            {(pages ?? []).map((p) => (
              <li key={p.id}>
                <Link to="/page/$slug" params={{ slug: p.slug }} className="text-foreground/80 hover:text-primary">
                  {tr(p.title)}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/contact" className="text-foreground/80 hover:text-primary">
                {t("contactFooter")}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom bar — hidden on mobile */}
      <div className="hidden border-t border-border/70 sm:block">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-1 px-4 pb-20 pt-3.5 text-center text-[11px] text-muted-foreground sm:flex-row sm:px-6 sm:text-start lg:pb-3.5">
          <p className="max-w-full">{tr(settings?.copyright_text)}</p>
          <p>
            Powered by <span className="text-foreground">{settings?.site_name ?? "Safe Service"}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
