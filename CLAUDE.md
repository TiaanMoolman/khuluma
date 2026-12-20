# Khuluma — notes for development

South African AAC web app for children (eye gaze, switch, touch, CVI). Live at https://www.getkhuluma.com (landing `/`, app `/app/`, guides `/help/`).

## Build and test
- Edit sources in `src/`, then run `python3 src/build.py` → writes `app/index.html` (app), `index.html` (landing) `privacy/index.html` (from `src/privacy.html`) `admin/index.html` (from `src/admin.html`, the administrator page at /admin) and `unsubscribe/index.html` (from `src/unsubscribe.html`, the link in tips emails). Never edit those two outputs by hand.
- Pictures: `/sym/fl` (Fluent Emoji Flat, default) and `/sym/tw` (Twemoji); `src/symbols.js` lists what exists. After adding vocabulary with new emoji, rerun `tools/symbols.py` (see its docstring) so the new pictures are bundled.
- Child voices: `/voice/v2/girl|boy/*.mp3`, listed in `src/voices.js` (English board words, played instead of the device voice when Voice is “Child voice”). After adding English vocabulary, run `tools/kidvoice.py` collect → make → manifest (see its docstring).
- Academy lesson text lives in `src/academy.js`; extra vocabulary (Dec 2026 topics) in `src/vocab2.js` (both inlined by build.py).
- Approved word corrections from Language review (`supabase/language.sql`) are fetched at start and applied over ITEMS; the review CSV export is how corrections get merged back into `src/langs.js`.
- CSS lives in `src/shell.html` (real) and is mirrored in `src/style.css`; change both.
- No framework, no npm dependencies. Supabase JS loads from CDN. Test with Playwright against a local build (`file://`), opening settings by holding `#gearNav`.
- Regression tests (communication path, offline, scanning, lapsed board): `python3 tests/regression.py` — run before every push that touches `src/`.
- Offline: `src/sw.js` is stamped by `build.py` into `/sw.js`; pages are network-first, so pushes still reach devices.
- Push to `main` → Vercel deploys automatically.

## Backend
- Supabase project `khuluma` (ref `nqwjfinmgpnpzqrtzzss`). Never use the WestWoods Daybook project.
- SQL lives in `supabase/*.sql`; the owner pastes each file into the SQL Editor. Files must be safe to re-run and never destructive.
- Payments: `supabase/functions/paystack/index.ts`, deployed by the owner as `hyper-responder` (JWT verification off). Secrets only in Supabase secrets; never in code or chat.

## Rules
- Privacy by design: first name/nickname only; private notes (assessments, goals, observations) and shared photos/recordings are end-to-end encrypted with the child's family key (`V` in cloud.js, `supabase/privacy.sql`); photos/recordings stay on the device unless a parent shares. Don't add new personal fields without asking.
- Preserve children's boards, symbol positions, recordings and accounts. No destructive migrations.
- Communication must keep working without AI or paid cloud services.
- Don't rebuild what exists — check `docs/KHULUMA_FEATURE_AUDIT.md` first.
- Ask the owner before: architecture changes, data migrations, pricing changes, paid integrations, clinical instruments.
- Grown-up screens use the workspace tokens (`.ws` block in shell.html: forest, sage, gold, ivory, charcoal; Plus Jakarta Sans). Never apply them to the child’s board.
- Sans-serif fonts only. No practice (SML) branding.

## Docs
- `docs/KHULUMA_PRODUCT_SPEC.md` — master specification (long; read only the section you need).
- `docs/KHULUMA_ECOSYSTEM.md` — the six modules (Speak, Assess, Clinical, Print, Academy, Connect) and how they connect.
- `docs/KHULUMA_FEATURE_AUDIT.md` — status of every area, phased backlog, decision log. Update it when a backlog item is done.
