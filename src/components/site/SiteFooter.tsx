import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";

import { categoriesQuery, pagesQuery, settingsQuery } from "@/lib/site-data";
import { useSitePreferences } from "@/lib/site-preferences";

export function SiteFooter() {
  const { data: settings } = useQuery(settingsQuery);
  const { data: pages } = useQuery(pagesQuery);
  const { data: categories } = useQuery(categoriesQuery);
  const parents = (categories ?? []).filter((c) => !c.parent_id).slice(0, 6);
  const { t } = useSitePreferences();

  return (
    <footer className="mt-12 border-t border-border bg-surface/40 sm:mt-16 lg:mt-24">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-x-5 gap-y-8 px-4 py-9 sm:gap-x-10 sm:gap-y-10 sm:px-6 sm:py-11 lg:grid-cols-4 lg:gap-9 lg:py-14">
        <div className="col-span-2 sm:col-span-1">
          <h3 className="font-display text-lg font-semibold">{settings?.site_name ?? "Safe Service"}</h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground sm:mt-3">{settings?.footer_about}</p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase text-muted-foreground sm:text-sm">{t("servicesFooter")}</h4>
          <ul className="mt-3 space-y-2 text-sm sm:mt-4">
            {parents.map((c) => (
              <li key={c.id}>
                <Link to="/category/$slug" params={{ slug: c.slug }} className="text-foreground/80 hover:text-primary">
                  {c.name}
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

        <div>
          <h4 className="text-xs font-semibold uppercase text-muted-foreground sm:text-sm">{t("information")}</h4>
          <ul className="mt-3 space-y-2 text-sm sm:mt-4">
            {(pages ?? []).map((p) => (
              <li key={p.id}>
                <Link to="/page/$slug" params={{ slug: p.slug }} className="text-foreground/80 hover:text-primary">
                  {p.title}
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

        <div className="col-span-2 border-t border-border/70 pt-6 sm:col-span-1 sm:border-t-0 sm:pt-0">
          <h4 className="text-xs font-semibold uppercase text-muted-foreground sm:text-sm">{t("getInTouch")}</h4>
          <ul className="mt-3 grid gap-3 text-sm text-foreground/80 sm:mt-4 sm:block sm:space-y-3">
            {settings?.contact_whatsapp && (
              <li className="flex min-w-0 items-center gap-2 break-all">
                <MessageCircle className="size-4 shrink-0 text-primary" /> {settings.contact_whatsapp}
              </li>
            )}
            {settings?.contact_telegram && (
              <li className="flex items-center gap-2">
                <Send className="size-4 shrink-0 text-primary" /> {settings.contact_telegram}
              </li>
            )}
            {settings?.contact_email && (
              <li className="flex min-w-0 items-center gap-2 break-all">
                <Mail className="size-4 shrink-0 text-primary" /> {settings.contact_email}
              </li>
            )}
            {settings?.contact_phone && (
              <li className="flex items-center gap-2">
                <Phone className="size-4 shrink-0 text-primary" /> {settings.contact_phone}
              </li>
            )}
            {settings?.contact_address && (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" /> {settings.contact_address}
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-border/70">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-1.5 px-4 pb-24 pt-4 text-center text-xs text-muted-foreground sm:flex-row sm:px-6 sm:pb-24 sm:pt-5 sm:text-start lg:pb-5">
          <p className="max-w-full">{settings?.copyright_text}</p>
          <p>
            Powered by <span className="text-foreground">{settings?.site_name ?? "Safe Service"}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
