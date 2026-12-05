# Project memory

## Product intent & audience

- Single-page marketing site for "Leville Jewellery" (Leville Batumi), a small Georgian silver/gold jewelry business based in Batumi, operating since 2020.
- All visible content in Georgian; audience is Georgian-speaking customers, orders fulfilled via Wolt (delivery in Batumi).
- Lean scope: no backend, database, auth, cart, or checkout; desktop-only layout (min-width ~1280px), mobile/responsive work deferred.
- Content is hardcoded in one editable data file (`src/data/content.ts`) including product names, prices, links, and commented image paths.

## Brand personality & voice

- Calm, warm, luxurious, feminine-leaning small-business feel; friendly and trust-building.
- Voice emphasizes handmade quality, gift-readiness, and local Batumi delivery.

## Visual design & UX direction

- Palette: warm off-white/cream background, champagne-gold and muted sage/dusty-grey accents, dark charcoal text; no harsh colors.
- Typography: Noto Serif Georgian for headings, Noto Sans Georgian for body (Google Fonts).
- Layout: generous whitespace, large rounded corners, thin elegant lines; content centered for wide screens.
- Interactions: subtle fade-in on scroll, gentle hover effects; avoid clutter.
- Product photos use neutral soft-colored placeholder blocks until real images are supplied.
- Component structure: small split components (header, hero, categories, collection grid, about, contact, footer) for cheap edits.

## Decisions, constraints & rationale

- Vite + React + Tailwind; no extra UI/icon packages beyond lucide-react.
- `@/` path alias (maps to `src/`) used instead of deep relative imports.
- Placeholders (Wolt link, Instagram/Facebook URLs, phone, address) marked with TODO comments in the data file.
- Single `src/data/content.ts` as the sole edit point for non-developer changes.
- Production build verified passing.

## Open questions & assumptions

- Wolt order link not yet provided (currently a placeholder URL).
- Instagram/Facebook links, phone number, and physical address are placeholders pending real values.
- Real product photography to be added later; placeholder blocks stand in.
- Mobile/responsive layout intentionally deferred; may be requested later.
- Follow-up pages (e.g., separate collection pages) not planned; single-page only.