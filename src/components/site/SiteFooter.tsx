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
    <footer className="mt-16 border-t border-border bg-surface/40 sm:mt-24">
      <div className="mx-auto grid w-full max-w-6xl gap-9 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:py-14">
        <div>
          <h3 className="font-display text-lg font-semibold">{settings?.site_name ?? "Safe Service"}</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{settings?.footer_about}</p>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase text-muted-foreground">{t("servicesFooter")}</h4>
          <ul className="mt-4 space-y-2 text-sm">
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
          <h4 className="text-sm font-semibold uppercase text-muted-foreground">{t("information")}</h4>
          <ul className="mt-4 space-y-2 text-sm">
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

        <div>
          <h4 className="text-sm font-semibold uppercase text-muted-foreground">{t("getInTouch")}</h4>
          <ul className="mt-4 space-y-3 text-sm text-foreground/80">
            {settings?.contact_whatsapp && (
              <li className="flex min-w-0 items-center gap-2 break-all">
                <MessageCircle className="size-4 text-primary" /> {settings.contact_whatsapp}
              </li>
            )}
            {settings?.contact_telegram && (
              <li className="flex items-center gap-2">
                <Send className="size-4 text-primary" /> {settings.contact_telegram}
              </li>
            )}
            {settings?.contact_email && (
              <li className="flex items-center gap-2">
                <Mail className="size-4 text-primary" /> {settings.contact_email}
              </li>
            )}
            {settings?.contact_phone && (
              <li className="flex items-center gap-2">
                <Phone className="size-4 text-primary" /> {settings.contact_phone}
              </li>
            )}
            {settings?.contact_address && (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 text-primary" /> {settings.contact_address}
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-border/70">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <p>{settings?.copyright_text}</p>
          <p>
            Powered by <span className="text-foreground">{settings?.site_name ?? "Safe Service"}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
