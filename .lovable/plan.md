# Safe Service header, language, theme, logo, and responsive refresh

## Goal
Make the public storefront feel polished on mobile, tablet, and desktop while adding theme and language controls, a distinctive Safe Service logo, and a true full-width hero banner with readable overlay content.

## Build
- Add a reusable public-site preferences layer that stores the visitor’s selected theme and language locally, applies it before/after hydration without layout mismatch, and updates the document language/direction.
- Support six popular languages with flags: বাংলা 🇧🇩, English 🇬🇧, हिन्दी 🇮🇳, العربية 🇸🇦, Español 🇪🇸, and Français 🇫🇷. Translate the storefront’s built-in labels, calls to action, trust text, empty/loading states, footer headings, and contact/product UI; admin-authored category, service, banner, and policy content stays exactly as entered.
- Add compact light/dark and language controls beside search on desktop and in the mobile header/menu. Persist both selections and support right-to-left layout for Arabic where appropriate.
- Define complete semantic light and dark palettes in the design system, preserving the existing Deep Night identity as dark mode and creating a high-contrast light counterpart.
- Create a custom Safe Service shield/“S” brand mark and use it in the header fallback instead of the current plain letter tile; keep an admin-uploaded logo as the highest-priority override.
- Rebuild the hero as a single full-width responsive banner: desktop/mobile image sources, full-bleed cover image, controlled contrast overlay, and the existing title/subtitle/buttons positioned above it. Keep the slider controls usable and the fallback visually complete when no banner image exists.
- Tighten responsive behavior across all public routes: header/menu sizing, mobile search, hero height and typography, service grids, product details/gallery/tabs, category filters, contact links, footer columns, spacing, wrapping, and tap targets.

## Technical details
- Add a small context/provider plus translation dictionary; no external translation API or new database schema is required.
- Use existing shadcn Button/Dropdown components and semantic Tailwind tokens for all new controls and states.
- Keep current Supabase queries, admin workflows, R2 URL fields, and contact-based ordering unchanged.
- Add the missing route-level social metadata fields while touching public routes.

## Verification
- Check theme persistence, each language selection, Arabic direction, search/menu interactions, and hero buttons in the live preview.
- Verify homepage, services, category, product, contact, and policy pages at 390px mobile, 768px tablet, and 1280px desktop with no horizontal overflow or overlapping text.
- Confirm the latest automated build is successful and review runtime/console logs.
