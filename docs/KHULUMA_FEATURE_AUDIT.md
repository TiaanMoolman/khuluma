# Khuluma — feature audit, gap analysis and phased backlog

Audit date: 10 December 2026. Audited against `docs/KHULUMA_PRODUCT_SPEC.md` (the master specification).
Method: targeted reading of the repository (no full rewrite). The code paths named below were checked; "REQUIRES TESTING" means the code exists but has not been tested on real devices or with real children.

Status key: **COMPLETE** · **PARTIAL** · **MISSING** · **TEST** (requires testing) · **CLINICAL** (requires clinical validation) · **BLOCKED** (external dependency).
Priority follows spec §28 (P0–P4). Size: S (≤1 day), M (2–5 days), L (1–3 weeks), XL (more).

---

## 1. What the platform is today (architecture snapshot)

| Part | Where | Notes |
|---|---|---|
| Child app (single page, plain JS, no framework, no dependencies) | `src/shell.html`, `src/app.js` (~1 200 lines), `src/vocab.js`, `src/adv.js`, `src/langs.js` | `python3 src/build.py` inlines everything into `app/index.html`. |
| Accounts, teams, billing, therapist hours, admin | `src/cloud.js` | Supabase JS from CDN. |
| Landing page / help / video guides | `src/landing.html` → `index.html`; `help/`, `help/watch/` | Vercel static hosting. |
| Database | Supabase project `khuluma` (`supabase/*.sql`) | 21 tables/functions with row-level security; 40+ policies. Ad-hoc SQL files, no migration tool. |
| Payments | Edge function `supabase/functions/paystack/index.ts` (deployed as `hyper-responder`) | Paystack live; trial card check; subscriptions; therapist hour packs; photo packs; sign-up email via Resend. |
| Local storage | `localStorage` (settings, board, log) + IndexedDB (photos, recordings) | Per device; syncs to the child's board in Supabase. |
| Speech | Browser `speechSynthesis` + recorded audio per word | No cloud voice. |
| Symbols | Bundled Microsoft Fluent Emoji Flat (default, MIT) or Twemoji (option, CC BY 4.0) in `/sym`, device emoji as a third option and as fallback; personal photos | Same pictures on every device; skin tone setting. No AAC-specific drawn core set yet (abstract words drawn as emoji). |

Technical debt worth knowing: regression tests only for the communication path (`tests/regression.py`, 13 checks); no service worker; SQL is applied by hand file-by-file (no migration history); CSS is duplicated in `shell.html` and `style.css`; `app.js` is one large file; there is no error reporting from devices.

---

## 2. Gap analysis by area

### P0 — Critical communication and safety

| Feature | Status | Where | Current limitation | Required development | Size | Acceptance criteria |
|---|---|---|---|---|---|---|
| Voice output (English) | COMPLETE · TEST | `tts()`, `ttsWait()` in `app.js` | Depends on the device's built-in voices; quality varies by device. | Device test matrix; clear message when no voice is installed. | S | Every tile speaks on iPad Safari, Android Chrome, Windows Chrome, Mac Safari. |
| Voice output (af, zu, xh, st) | PARTIAL — decision 10 Dec: families record their own voice for now (guided “Record our language”); cloud voices deferred | `VOICE_READY=['en']` | Silent unless the device has that voice; labelled "voice coming soon". Recordings work. | Voice-provider decision (§7) and native-speaker testing. | L | Native speaker signs off pronunciation of the core board per language. |
| Recorded audio fallback | COMPLETE | recordings in IndexedDB | Per word only; no phrase recordings for QuickFires. | Add phrase recordings. | S | A recorded phrase plays offline. |
| **Offline communication** | **COMPLETE · TEST** (10 Dec: `src/sw.js` → `/sw.js`, manifest, icons; tested offline in Chromium; needs iPad/Android check) — was MISSING | no service worker | Board data is stored locally, so the board keeps working while the tab stays open. A reload or a cold start without internet shows nothing. The website FAQ already claims offline use (inaccurate). | Service worker caching the app shell, fonts and emoji font; installable web app manifest; offline test protocol. Correct the FAQ until then. | M | iPad in flight mode: open from home screen → board loads, speaks, recordings play, changes sync after reconnect. |
| Single-word communication | COMPLETE · TEST | "Say each word when chosen" (`speakEach`), First words 1–9 ladder | Sentence bar can't be fully hidden. | Option to hide the message bar. | S | With bar hidden, every selection speaks at once; nothing else changes. |
| Functional core vocabulary | COMPLETE · CLINICAL | `vocab.js` (≈620 entries, 60-word core) | Core list not yet reviewed by an SLP against SA research. | SLP review. | — | Review recorded in the decision log. |
| **Stable motor planning** | **COMPLETE · CLINICAL** (10 Dec: Board & language › “As the board grows: Words stay in place” — full-size grid, words revealed in their master cells; board history with restore. Existing boards stay on “Board resizes” until a therapist switches) — was PARTIAL | `coreLayout()` in `vocab.js` | Changing the grid size (12 → 20 → 48) moves words to new positions. No board version history; no restore. | Fixed master layout with masking (hide/reveal in place); version history + restore. Needs a migration plan for existing children. | L | A word keeps the same row/column at every grid size that shows it; a therapist can restore yesterday's board. |
| Subscription expiry keeps communication | COMPLETE · TEST | `setLock()`, `emergKeys()` | Lapsed boards keep 12 emergency words + body map; established personal vocabulary is not kept. | Decide policy (spec §24): keep the child's own board read-only? Commercial decision. | S–M | Policy written; tested with an expired licence. |
| Emergency/self-advocacy words | COMPLETE · CLINICAL (10 Dec: 6 QuickFires added; lapsed board now keeps 19 words — also fixed a bug where “I’m hungry/thirsty/tired” never showed on the lapsed board) | `EMERG_EN` | List lacks "don't touch me", "I don't understand", "something else", "wait", "break", "that's not what I meant". | Add to core and to the lapsed board; clinical review of wording. | S | Words reachable in ≤2 selections, also when lapsed. |
| Data protection (technical) | PARTIAL | RLS in `schema.sql`, `billing.sql` | No audit log; no in-app account deletion or data export; no privacy policy or terms; consent tick box only for invites. | See §23 below. | M | — |
| iPad + Android compatibility | TEST | — | Built and tested in desktop Chromium only. No device matrix. | `KHULUMA_DEVICE_COMPATIBILITY.md` + real-device testing. | M | Matrix filled for 6 device/browser pairs. |

### Access and CVI

| Feature | Status | Where | Gap | Size |
|---|---|---|---|---|
| Touch, button/word size, grid density | COMPLETE (10 Dec: select on press or release, hold-before-it-counts) | settings › Board, Access | Keyguard spacing preset still open. | S |
| Activity guides + sessions (SLP method) | COMPLETE · CLINICAL | Per activity: aim, 4 target words (gold ring in session), least-help-first ladder (wait → comment → point → model → recast/add one), 4 games/songs/temptations; session bar counts child words, target uses and partner modelling, tally of answers by existing support levels; stored on device only (`khuluma.sessions`), in Insights report | SLP review of guide text; Afrikaans guide text | — |
| Speech activities (fixed-layout play boards) | COMPLETE | 6 boards (animal sounds, vehicle sounds, colours, how I feel, what is happening, touch your …), EN/AF, in Library and Home; fixed positions like a printed SLP board | — | — |
| No repeat (accidental repeats) | COMPLETE | `guard` setting, 0–10 s; Speak/My messages don’t restart a message still playing | — | — |
| Eye gaze via OS pointer (iPad Eye Tracking, Mac/Windows trackers) | COMPLETE · TEST | `ipad`/`dwell` modes, dwell time | Untested with dedicated hardware (Tobii, Skyle, Irisbond). Camera-only gaze is not offered (correct per spec). | Hardware matrix |
| Rest my eyes, gaze training | COMPLETE | `restBtn`, Gaze training tab | — | — |
| Switch scanning | COMPLETE · TEST (10 Dec: step/2-switch, first-option time, times round a row, switch key capture, switch test) — was PARTIAL | `stepScan()` | Single-switch automatic row→item scanning only. Missing: step scanning, two-switch, first-item delay, repetition count, switch mapping UI, switch test. | M |
| **Auditory scanning** | **COMPLETE · TEST** (10 Dec: Access › “Say each option while scanning”, quiet cue voice) | — | Spoken cue for each item while scanning (partner/cue voice). `lookSpeak` already speaks on gaze in CVI mode. | S–M |
| CVI profile | COMPLETE · CLINICAL | Vision & CVI tab | Rich (items 1–9, colour, field, motion, bubbling, silhouettes, font). Named access profiles added 10 Dec (Setup & backup); default colours could read as "the CVI look". | S (profiles) |
| YES/NO placement and size | COMPLETE | `ynPos` (fixed 8 Dec) | — | — |

### Communication modes (spec §8)

| Mode | Status | Notes |
|---|---|---|
| Single word | COMPLETE | see above |
| Phrases / QuickFires | COMPLETE | add phrase recordings and personal quick messages per child (S) |
| Sentence building | COMPLETE | Delete/Clear/Copy; "Build full sentences" grammar option. **No word forms** (plurals, -ing, past). M |
| Text / keyboard | PARTIAL | Keyboard exists; no word prediction on the keyboard, no saved messages, no message history. M |
| Visual scenes | COMPLETE | Personal photo scenes with hotspots; option to hide hotspot rings requested (S). |
| Partner-assisted (printed rows, yes/no, passport) | COMPLETE | Printed scanning rows done; auditory scanning missing. |

### P1 — South African differentiation

| Feature | Status | Gap / dependency | Size |
|---|---|---|---|
| Khuluma symbol library | MISSING · CLINICAL | Needs an illustrator, a symbol standard, SLP review per abstract concept. Do **not** generate or copy commercial symbols. A concept table (spec §4) is the first technical step. | XL |
| Concept database (IDs, labels, symbol variants, licensing, review status) | PARTIAL | `ITEMS` keys act as concept IDs; labels per language exist; no symbol variants/licensing/review fields. | M |
| SA cultural vocabulary | PARTIAL | Some SA words exist (pap, boerewors, biltong, vetkoek, koeksisters, rooibos, braai, taxi, ouma); missing e.g. gogo, spaza, bakkie. Needs a structured review against the spec list. | M + clinical |
| Language-specific vocabulary (not translation) | PARTIAL · CLINICAL | af, zu, xh, st labels exist; isiZulu/isiXhosa/Sesotho marked as **draft** in `langs.js`. No noun-class/concord handling. Needs native-speaker SLPs. | XL |
| Native-speaker review workflow | PARTIAL (10 Dec: families correct spelling per board while recording; system-wide SLP review dashboard still open) | Review dashboard for language reviewers. | M |
| SA voice engine | MISSING · BLOCKED | Provider comparison (Azure, Google, local models, recorded word banks). Must keep a free offline fallback. | L |

### P2 — Clinical

| Feature | Status | Notes | Size |
|---|---|---|---|
| AAC assessment module | COMPLETE · CLINICAL (10 Dec: Assess › Full AAC assessment — communication profile, physical access, senses, environment, drafted recommendations in 9 areas that the therapist edits, printable report, creates first goals) | — |
| Access assessment toolkit | COMPLETE · CLINICAL | **Khuluma Assess** (Settings › Assess): touch, eye gaze, switch, visual/CVI, motor planning, communication profile; saved per child (`supabase/assess.sql`), suggested settings, copyable report. Needs therapist review of thresholds. | — |
| Goals and outcome infrastructure | COMPLETE · CLINICAL (10 Dec: Settings › Goals — therapist goals from templates, observations by the whole team on a 5-level support scale with place/date/note, trend, progress report; app use labelled separately; `supabase/goals.sql`). Validated measures: slot only. | — |
| Usage insights | COMPLETE | Insights tab, report text incl. partner modelling. Clearly label as usage, not outcome. | S |
| Multidisciplinary dashboard / notes / audit trail | PARTIAL | Team per child with roles (parent, therapist), therapist approval, admin. No notes, no shared goals, no audit trail. | L |

### P3 — Implementation and scale

| Feature | Status | Notes |
|---|---|---|
| Partner coach / Academy | COMPLETE · CLINICAL (10 Dec: Khuluma Academy — the 20 lessons of the spec, paths for parents/teachers/carers/therapists, quick checks, therapist recommends lessons, completion synced with the board; content to be reviewed by an SLP) — was PARTIAL | 16 coach tips, modelling mode, wait timer, video guides in `help/watch`. No structured courses or assignments. |
| Communication passport | COMPLETE | Includes yes/no, access, CVI, partner strategies, contacts. Missing: emergency needs section, PDF export outside print. |
| Low-tech print | COMPLETE (19 Dec: full communication book with chosen sections, contents, tabs, page numbers, low-ink, binder margin; important-messages page) | A4 only (no A3). |
| Institutions (schools, practices) | COMPLETE · TEST (10 Dec: `supabase/orgs.sql` + Account › School or practice — create/join with code, admin lists staff and children, assigns staff as teacher (parent-level) or therapist; Khuluma admin sets licence-until date by hand; SQL tested on local Postgres) | West Woods can start. |
| Sponsorship | PARTIAL | An organisation of kind “sponsor” can hold children and be covered by hand; aggregated impact reporting still open. |
| Research infrastructure | MISSING | Separate consent; de-identified export. Do later. |

### P4 — Later
AI assistance, advanced prediction, more languages, integrations: **not started — correct for now.**

### Privacy, security, governance (spec §23)

| Item | Status |
|---|---|
| Parent consent on accepting an invite | COMPLETE (`consented_at`) |
| Row-level security per child | COMPLETE · TEST (needs a permissions test script) |
| Privacy policy, terms, refund policy | **MISSING — legal review needed** |
| Account deletion, data export (POPIA rights) | MISSING (local backup file exists) |
| Audit log of who changed a board | MISSING |
| Secrets in Supabase secrets only, service key never in client | COMPLETE |
| Incident response, third-party assessment (Supabase, Paystack, Resend, Vercel) | MISSING — documentation |

---

## 3. The ten questions (spec §31)

1. **Already works:** core board 1–60 with First-words ladder; touch, OS eye gaze with dwell, single-switch scanning; full CVI mode; yes/no; body map; QuickFires; keyboard; personal photos, recordings and scenes; 2nd language labels; teams (parent + therapists) with sync; trials and Paystack billing; therapist free time and hour packs; photo allowance; print boards, passport; partner coach and modelling; video guides; admin with sign-ups.
2. **Incomplete:** motor-planning stability, switch access depth, keyboard (prediction, saved messages), non-English voices, emergency vocabulary, print options (A3, low ink, books).
3. **Genuinely missing:** offline app loading, auditory scanning, symbol library, word forms, goals/outcomes, assessment, audit log, account deletion/export, institutions, privacy documents.
4. **Needs clinical input:** core vocabulary review, emergency wording, African-language vocabularies, symbol concepts, CVI defaults, assessment content, outcome measure.
5. **Needs external licensing:** any third-party symbol set (ARASAAC is non-commercial; Mulberry CC BY-SA; PCS/SymbolStix commercial), cloud voices, the researcher's outcome measure.
6. **Needs hardware testing:** dedicated eye trackers, Bluetooth/USB switches, iPad Eye Tracking, low-cost Android tablets.
7. **Needs legal/regulatory review:** privacy policy and terms (POPIA, children's and health information), clinical decision-support claims, research consent.
8. **Should not be developed yet:** AI features, research platform, institutional billing beyond a simple school licence, native app rebuild.
9. **Greatest risk to users:** (a) no offline loading — a child can lose their voice when the connection drops; (b) words moving when the grid size changes; (c) missing privacy documents and deletion rights; (d) no automated tests on the communication path.
10. **Greatest competitive advantage:** natural Afrikaans/isiZulu/isiXhosa/Sesotho voices with culturally fitting symbols and vocabulary, at South African prices, with CVI and eye-gaze built in.

---

## 4. Phased backlog

Each item is small and independently testable. Items marked ⚠ need your approval before starting (architecture, data migration, money, or external services).

### Phase 1 — Reliability and safety (start here)
1. ✅ **Offline loading** — service worker + manifest; offline test on iPad and Android; correct FAQ wording. *(M)*
2. ✅ **Auditory scanning** — speak each group/item while scanning; separate cue volume/voice; on/off. *(S–M)*
3. ✅ (built; SLP wording review still open) **Emergency and self-advocacy words** — add the missing words to the core vocabulary and the lapsed board, wording reviewed by an SLP. *(S + clinical)*
4. ✅ **Regression tests** for the communication path (tile → message → speech, scanning, dwell, offline) using Playwright. *(M)*
5. **Privacy policy, terms, consent at sign-up, delete-my-account, export-my-data** — ✅ privacy notice, consent, delete and export built (Dec 2026); terms of use and legal review still open. *(M, ⚠ legal)*
6. **Device compatibility matrix** — real iPad, Android tablet, Windows + tracker, switch. *(M, hardware)*

### Phase 2 — Motor planning and access depth
7. ✅ **Fixed master layout with masking** + migration plan for existing boards (no destructive migration: old layout kept as a restorable version). *(L)*
8. ✅ **Board version history and restore.** *(M)*
9. ✅ **Switch access depth** — step scanning, two switches, first-item delay, repetitions, switch test screen. *(M)*
10. ✅ **Touch options** — activate on release, hold duration. *(S)*
11. ✅ **Named CVI/access profiles** saved per child. *(S)*

### Phase 3 — South African language and symbols
12. **Concept table** (ID, labels, symbol variants, licence, review status). *(M)*
13. ⚠ **Voice provider comparison and pilot** (cost, offline, licensing; native-speaker test). *(L, paid service)*
14. **Language review dashboard** for native-speaker SLPs. *(M)*
15. ⚠ **Symbol library pilot** — 20 core concepts illustrated, SLP-reviewed, user-tested; emoji kept as an option. *(XL, illustrator)*

### Phase 4 — Clinical
16. ✅ Goals and observations (parent/teacher/therapist), clearly separated from usage data. *(L)*
17. ✅ Access assessment toolkit with recorded results. *(M)*
18. ✅ Assessment module (therapist-edited recommendations). *(L + clinical)*
19. ⚠ Outcome-measure integration (only with the researcher's permission and instrument). *(BLOCKED)*

### Phase 5 — Scale
20. School/practice licences, Academy courses, sponsorship, research tools.

---

## 5. Decision log

| Date | Decision |
|---|---|
| 2026-12-06 | Therapists free with 1 h/day; hour packs 2/5/10/20 h at R89/R149/R249/R349. |
| 2026-12-08 | Photos: 50 per child included (fair use), once-off R349 for 200, contact for more. |
| 2026-12-08 | YES/NO split left/right by default on CVI boards only. |
| 2026-12-10 | New workspace look for all grown-up screens: forest #173E35, sage #65877A, gold #D5BC83, ivory #F6F7F3, charcoal #25332E, Plus Jakarta Sans; settings as a two-panel workspace (sidebar: This child / Clinical / Resources / Workspace, child header). The child’s board is unchanged. |
| 2026-12-10 | Organisations built with owner decisions: school pays Khuluma outside the app (admin switches cover on by hand); teachers act like parents on a board; org admins list and assign but don’t see boards. Families who already pay keep their own licence. |
| 2026-12-10 | Phase 5 started: Academy built (`src/academy.js`). Organisation accounts (schools, practices, sponsors) wait for owner decisions on pricing and teacher permissions. |
| 2026-12-10 | Phase 4 item 18 done: full AAC assessment (`aac` results; assess.sql re-run needed for the new kind). Recommendation drafting rules are starting points for clinical review. |
| 2026-12-10 | Phase 4 item 16 done: goals + observations (support levels: not yet / after modelling / after a prompt / after waiting / on their own — for SLP review). |
| 2026-12-10 | Decision: non-English voices come from parent recordings for now. Built “Record our language” (Quick setup › Voice): guided word-by-word recording + spelling fixes per language, synced to the team. Symbol library, concept table, voice provider deferred. 29 regression checks. |
| 2026-12-18 | “Repeat guard” renamed **No repeat** (Access › Timing), range 0–10 s in 0.25 s steps (default stays 0.7 s): the same button is ignored for that time, and Speak or My messages won’t restart the same message while it is still playing. Tests 65/65. |
| 2026-12-19 | Look refresh after TD Snap review (no tile moved): **Bright** word colours by default (setting Colours: Bright/Soft), pink folders with a round ➜ badge and the count moved to bottom-left, orange navigation buttons, current page name under NEXT. Folder badge moved to `::before`, which fixes the gaze dwell ring that the old corner triangle hid on folders. **Speech activities** added (`ACTIVITIES` in vocab2.js, views `acts` and `act:<id>`, fixed grid; CVI and small screens fall back to normal pages). Tests 71/71. |
| 2026-12-19 | **Activity guides and sessions** built from SLP practice (aided language modelling, expectant waiting, least-to-most prompting, recasting, communication temptations, songs/books with pauses, prompt-level data). Opened by holding 🎓 on an activity page or from Partner coach. Session data uses the existing goal support levels (no new instrument), stays on the device, and is listed in the report. Guide text English only for now. Tests 77/77. |
| 2026-12-19 | Design pass on grown-up screens after owner feedback (“looks AI, not wow”). Activity guide rebuilt as a therapist's activity card: full-width forest hero with the target words shown as real board tiles, a **help staircase** (wait → wonder aloud → point → model, then “respond and add one”) with activity-specific examples, ways to play tagged Song/Game/Temptation, and a stacked chart of answers by help level per session. Session bar uses the same help colours. Settings: sentence-case labels (no all-caps), larger page titles, content aligned to the sidebar, borderless cards, board-size preview in word colours. |
| 2026-12-19 | Design pass continued. **Insights**: plain-language summary band; **Where on the board** heat map of the Core words page (used buttons fill with their word colour, unused are dashed) with left/middle/right share and a positioning hint when one side dominates (eye gaze, visual field); language growth as a last-month/this-month table, new words as coloured word chips, kinds of words as a word-colour bar; most-used words with pictures and word colours; recent messages as bubbles; speech activity sessions chart. **Partner coach**: full-width header with activity cards, topic list on the left, tips as readable lessons with Do / Try today / Avoid rows. Tests 78/78. |
| 2026-12-19 | **Pictures**: owner compared Mulberry (rejected: adult style, 16 of 27 core words missing; ARASAAC not allowed commercially) with free emoji sets and chose **Microsoft Fluent Emoji Flat as standard, Twemoji as an option**, device emoji as a third choice. 763 of 777 Khuluma emoji from Fluent, the rest from Twemoji; skin tone setting (5 tones, 100 people/hand pictures). Files in `/sym` (served from Khuluma's own site, saved for offline in a store that survives updates); a picture that can't load falls back to the emoji, so communication never depends on the files. CVI mode keeps device emoji for its silhouette and colour settings. Credits in settings and privacy notice. Tests 85/85. |
| 2026-12-19 | **CVI pictures**: Fluent High Contrast drawings (763) in `/sym/hc`, painted in the child's CVI highlight colour (CSS mask; a hidden image checks the file loaded, else the emoji shows). Setting Vision & CVI › Pictures in CVI mode: High-contrast drawings (default for new CVI boards) or Colour pictures (kept automatically for boards already in CVI mode, so a child's familiar pictures don't change without an adult choosing). **Bug fixed:** boards that start in CVI mode failed to open (first render ran before the rest of the script loaded, since My day was added to Home); first render now waits one tick. Tests 89/89. |
| 2026-12-19 | Bug (owner report): words were spoken on mouse hover on a normal touch board, then again on click. “Say the word when looked at” now only works in eye-gaze modes (iPad Eye Tracking, app dwell); a click cancels a hover word not yet said; turning CVI off restores the setting to what it was before CVI switched it on. Tests 91/91. |
| 2026-12-19 | Owner report: pale pictures (Good job star, toilet, cup) hard to see on coloured buttons. All bundled pictures now get a thin dark outline (CSS drop-shadow, not in CVI). New setting “White behind pictures” (off by default) puts a white square behind each picture, like printed symbol cards. Tests 94/94. |
| 2026-12-19 | **Communication book** (Print › Communication book, now the default when opening Print from the workspace). Parents tick sections: cover (photo, “give me time”, handwritten return lines — no personal details stored), contents with page numbers, how to talk with me (steps + the passport’s yes/no signals and wait time; row-scanning note for switch users), About me passport (portrait books), core board in the same layout as the screen, yes/no/don’t know/stop, important messages (the emergency set), where it hurts (body parts + pain scale), QuickFires, feelings, my words with photos, My day timetable, any topics (incl. advanced), speech activities, alphabet board. Options: paper orientation (portrait swaps rows/columns), pictures per page, core size, section tabs (one per topic), binder margin, low-ink, CVI, second language, row numbers, cutting lines. Choices remembered on the device (`khuluma.book`). All prints now use the bundled pictures; Print waits for pictures to load before opening the print dialog. Tests 101/101. |
| 2026-12-19 | **Looks** after comparing TD Snap, Proloquo2Go and LAMP: setting Look = **Notebook** (default: white flat buttons with a word-colour strip, bigger pictures, tight grid, slim NEXT row), **Device** (dark frame, white message “screen”, gold Speak, bold coloured buttons; good for eye gaze) or **Classic** (previous look). Positions and word colours unchanged; CVI keeps its own look. **Words light up while spoken** (voice word timing where the browser gives it, estimated otherwise; recordings light up word by word). Optional **soft click** on press. Tests 107/107. |
| 2026-12-19 | Owner decision: **Device is the standard look** for all boards; families can switch to Notebook or Classic (choice kept via `lookSet`; boards that never chose follow the standard). |
| 2026-12-19 | **Website refresh** (getkhuluma.com): all product pictures re-shot from today’s app (Device look, Fluent pictures, skin tones, CVI drawings, English+Afrikaans Food page, Insights heat map; `assets/*3.webp`), dark device bezel in the hero, the number strip replaced by an animated “I want to play” sentence (respects reduced motion), new sections for Speech activities and the Communication book, Insights replaces the old workspace picture, FAQ on pictures, sentence-case labels instead of all-caps. |
| 2026-12-20 | **Numbers**: Numbers page (0–20, 30, 40, 50, 100 drawn as numerals, plus how many, count, less, same, half, all, none, first, last, plus, minus, equals, number) in the left menu and on Home; digits row on the keyboard. Device look: readable dark text on keyboard, pain levels, notes, scenes; Control pictures fit their buttons. **Bug fixed:** No repeat blocked double letters (ball, hello) in Spell it and on the keyboard; Spell it is now exempt and keys only ignore a second touch within 0.25 s. Tests 113/113. |
| 2026-12-20 | **Website redesign** (owner: “less like AI created it”). Design system is now the AAC word-colour key: each part of the page wears the colour of what it is about (people yellow = who it’s for, actions green = what it does, describing blue = how it fits each child, things orange = what you get, social pink = home language and team, questions purple = FAQ), explained by a colour key under the sentence strip. Hero defines the name (khu·lu·ma, isiZulu: to speak). Six modules shown as board buttons with Fluent pictures instead of icon cards; icon-square checklists replaced by ruled lists; section markers are board buttons; font Atkinson Hyperlegible (designed for low vision). No gradient blobs, no all-caps labels. |
| 2026-12-20 | **Story video on the website**: “One minute with Lerato” (made-up child, real app captures, synthetic child-like narration, captions burnt in). `assets/story.mp4` (1280×720, ~4 MB) + poster; plays muted when scrolled into view (not with reduced motion), “Watch with sound” restarts it with sound. Service worker leaves .mp4 to the browser (range requests). Voice can be swapped for a real child’s recording later without re-filming. |
| 2026-12-20 | **Child voices (girl, boy)** (owner approved). Boy = the Benjamin voice from the videos (owner’s choice); girl = the same recordings raised 8%. v2 (owner: “not as good as the video”): remade at the videos’ speed (1.08) and sound chain, 64 kbps; words are joined on the audio clock with edge silence cut and a 70 ms gap. Every English board word, word form and board phrase (~3,000 each) made in advance with Kokoro (Apache 2.0) and stored as small MP3s in `/voice/v2/`; chosen under Voice → “Khuluma child voices”. A phrase plays as one recording when there is one, otherwise word by word; anything without a recording (typed words, other languages) uses the device voice; family recordings still come first. Works offline (service worker keeps played files; words on screen are loaded ahead). No AI or paid service at speaking time. Tool: `tools/kidvoice.py`. |
| 2026-12-20 | **Website “Try it” board**: a small working board on the landing page (core words, Food, Drinks, Toys pages, side menu like the app). Taps speak with the boy child voice (same recordings and joining as the app; device voice if a file can’t load); the top row suggests the next page (eat → Food, drink → Drinks, play → Toys) with a short glow; Speak lights each word; nothing is saved. |
| 2026-12-20 | **Separate administrator page** (`/admin`, `src/admin.html`; owner: “not intertwined into the same app”). Same sign-in as the board; only `is_admin` accounts get in. Top switch Administrator | Board; tabs: Overview (what needs you, new parents/therapists this week, children, paying, trials, payment requests, sign-ups per week, latest sign-ups), Therapists (waiting/approved/rejected, HPCSA + iRegister link, approve/reject/remove approval), Parents (new this week, no child yet, trial, paying, plan ended), Children & plans (EFT payments, cancel), Schools, Team & settings (therapist use, extra free time, reviewers). Uses the existing admin RPCs: no SQL changes. In the app, admins get an Administrator button in the board menu (a real tap, never dwell) and a Board | Administrator switch in the workspace; the old admin card in Account is now a link. |
| 2026-12-20 | **Tips emails** (administrator page › Emails). Choose parents / therapists / approved therapists / everyone, start from 8 ready-written practical tips (5 parents, 3 therapists) or a blank email, preview, send a test, send (two taps). Sent through Resend (same key as sign-up emails) by the email function `broadcast` action (admins only), 100 per batch, personal “Hi <first name>”, reply-to the admin, unsubscribe link + List-Unsubscribe header. `supabase/emails.sql`: `email_prefs` (private token, tips on/off), `email_sends` history, `email_recipients()` (service role only), `admin_email_overview()`. Unsubscribe page `/unsubscribe` (needs a click, so link scanners can’t unsubscribe people). Owner must run emails.sql and redeploy the function. Sign-up email now points to /admin. |
| 2026-12-11 | 1 500 words: 465 new words in `src/vocab2.js` (English + Afrikaans, duplicates of existing words left out). Standard (+123): Doing words, Things at home, South African life, Even more actions. Advanced (+342): Instruments, Birds, Plants & flowers, Buildings & rooms, Stories & make-believe, Opposites, Where is it?, More clothes, In the classroom, More sport, Phone & computer, Even more describing, Fruit & veg, Meals & treats, More animals, More body, More people, More time words. Totals: 917 standard, 1 541 with advanced (1 474 different words and phrases), plus 26 letters. isiZulu/isiXhosa/Sesotho for these words come through Language review. Tests 61/61. |
| 2026-12-11 | Bigger vocabulary: 9 new standard topics in `src/vocab2.js` (More feelings, Calm down, My say, What I think, Teen talk, Questions, Wild animals, Around town, Games; 144 words, English + Afrikaans). Standard + advanced now over 1 100 words. Teen look (Board & language): calmer tiles, Teen talk / What I think / My say first. Language review (`supabase/language.sql`, Settings › Workspace › Language review, only for reviewers set by the admin): native-speaker SLPs approve or correct each word per language (filters: core, all, new, phrases, page names; still to approve, missing, not sure), with notes and CSV export; approved words reach every board (public `lang_approved`, cached per device). isiZulu/isiXhosa/Sesotho for the new words still to be written by reviewers. Tests 61/61. |
| 2026-12-11 | Insights › Language growth: per month (compared with last month) different words used, messages spoken, words per message, % messages with 2+ words, longest message, new words this month (listed), kinds of words; added to the copied report. Stored as counts and word keys in the usage log (log.month, log.first); existing words are not counted as new. My day (🗓️ home page; Settings › My day, per device): visual schedule with Now/done steps, “Finished! What’s next?”, First / Then page, and a 1–15 minute visual timer with a chime. Tests 57/57. |
| 2026-12-11 | Letters & reading (🔤 on the home page and in the Library): Letter sounds (26 letters with an example word in English/Afrikaans; text-to-speech says the name and the example, and the real sound can be recorded per language in Record our language › Letter sounds); Spell it (a word from the child’s own board, letter by letter from 4 big choices, 2 in CVI, works with gaze and switches, gentle “try again”, celebration and next word); Read together (15 reading talk buttons and a tip for the adult). Not yet: phonological-awareness games beyond spelling, storybooks made from photos, letter sounds in isiZulu/isiXhosa/Sesotho example words. Tests 53/53. |
| 2026-12-11 | Word forms (English): after a verb, noun or describing word the Next row offers its forms first (ran / running / runs, dogs, bigger), with irregular verbs and plurals; choosing one replaces the word, choosing again switches back. Setting “Word forms in the Next row” (Board & language). Afrikaans and the other languages: not yet. My news (📰 menu and home page): parents and teachers add news (photo, one sentence, own voice) from Overview › Today’s news; it is a personal word in the “news” group, so it travels home ↔ school, and is removed after 14 days; the page also has 18 talk buttons (Guess what!, At school, It was fun, Me too, What about you?, Tell me more …) in English and Afrikaans. Talk words in isiZulu, isiXhosa, Sesotho still need translations. Tests 49/49. |
| 2026-12-11 | Find a word (🔍 in the message bar): searches the core board, QuickFires, library, personal words and scenes in the current and second language, shows the path (e.g. Library › Drinks › juice), says it, or opens the page and makes the button pulse for modelling. My messages (💬 in the message bar and on the home page): the last 30 spoken messages on this device can be said again with one choice; “Save this message” keeps it in Personal › My sentences (synced, reachable by gaze/switch). Regression tests 45/45. Next from the AAC research: word forms, “My news”/social talk, literacy tools, larger vocabulary, visual schedules, language-sample insights, teen boards. |
| 2026-12-11 | Owner decision: no medical aid motivation letter in Khuluma. Do not build or suggest it. |
| 2026-12-10 | Khuluma Control built: 🏠 Control page on the board (eye gaze, switch, touch, CVI) with on/off buttons, one-action buttons and Call caregiver (full-screen alarm until a carer taps “I’m coming”, max 60 s). Each button can say the request, run an Apple Shortcut (x-callback returns to Khuluma), call an https webhook (Home Assistant etc.), or open a link. Configured per device in Settings › Control and stored on the device only (links can switch someone’s lights). Open: reading the real device state, IR hub presets, a Control section on the landing page. |
| 2026-12-10 | Privacy by design (owner approved all six): first name/nickname only (surname warning); parents’ name optional; private notes (assessments, goals, observations) end-to-end encrypted with a per-child family key (AES-GCM), each member’s copy wrapped with their ECDH P-256 key pair, private key locked with their password (PBKDF2); older notes sealed in place on first open; photos/recordings stay on the device unless a parent shares (then encrypted); family code backup and reset; Download my data; Delete my account; privacy notice at /privacy/. SQL: `supabase/privacy.sql` (after assess, goals, orgs). Board itself and usage counts stay readable so communication never depends on a key. Legal review of the notice and cross-border transfer still needed; Supabase region to be checked. |
| 2026-12-10 | Landing page facelift: workspace palette (forest/sage/gold/ivory, Plus Jakarta Sans), six-module platform section, CVI, access, home language, workspace, families/therapists/schools, pricing, updated FAQ. New screenshots `assets/board2`, `cvi2`, `lang2`, `workspace` (.webp + -sm). Delete-my-account is not promised on the page until it is built. |
| 2026-12-10 | Phase 2 done (items 7–11): grow in place + migration rule (boards saved before keep resizing), board history (device copies, max 20), switch depth, touch options, access profiles. 26 regression checks. Open: board history in the cloud for the whole team; keyguard preset. |
| 2026-12-10 | Phase 1 started: offline loading, auditory scanning, self-advocacy phrases, regression tests done. Remaining Phase 1: privacy documents/deletion/export (legal), device matrix (hardware). |
| 2026-12-10 | Khuluma Assess built; ecosystem of six modules documented in `docs/KHULUMA_ECOSYSTEM.md`. Thresholds (80% first touch, 2 of 3 scans, 1.6× median for hard areas, 30% slowing for fatigue) are starting points for clinical review. |
| 2026-12-10 | Master spec adopted as `docs/KHULUMA_PRODUCT_SPEC.md`; build one module at a time from the backlog above. |
