# Product detail and responsive footer refresh

## Goal
Make product pages feel balanced and polished at mobile, tablet, and desktop sizes, while reorganizing the footer for compact, readable placement on smaller screens.

## Build
- Rework the product hero into responsive layouts: a compact stacked mobile view, a balanced tablet composition, and a controlled two-column desktop view.
- Constrain the product artwork with stable aspect ratios and maximum dimensions so images never dominate the page or vary unpredictably between products.
- Improve title, badge, contact message, delivery/trust details, and action placement with device-specific spacing and sizing.
- Turn description/additional information into a clearer content section and make related products consistently use 2 columns on mobile, 3 on tablet, and 4 on desktop.
- Redesign the footer so mobile uses compact grouped sections, tablet uses a balanced two-column arrangement, and desktop preserves the current four-column layout.
- Add enough bottom spacing on mobile/tablet so footer content is never obscured by the fixed category navigation.

## Technical details
- Keep existing product data, contact links, recent-view tracking, language/theme behavior, and direct-contact ordering unchanged.
- Use existing semantic design tokens, Button components, and responsive Tailwind utilities only.
- Preserve the current desktop footer content and hierarchy while changing its responsive placement.

## Verification
- Check representative product pages at 390px, 768px, and 1280px for image consistency, readable hierarchy, working tabs/actions, and no overflow.
- Check the complete footer at all three widths, including clearance above the fixed bottom navigation.
- Confirm the latest build and runtime console are clean.
