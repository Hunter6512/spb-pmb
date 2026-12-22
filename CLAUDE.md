# SPB-PMB — notes for Claude

Static site (GitHub Pages, `main` branch root) + Supabase (Auth, Postgres with RLS, Storage). No build step. User docs are in Thai in README.md.

## Layout
- One HTML page per screen; each page's logic is in `js/pages/<page>.js`. Shared helpers are in `js/app.js`: `sb` client, `esc()`, `requireAuth()`, `fillUserNav()`, `setNotice()`, `togglePw()`, `checkStrength()`, calendar helpers.
- CSS:
  - `css/base.css`: design tokens and shared components
  - `css/landing.css`: index
  - `css/auth.css`: login and register
  - `css/app.css`: signed-in pages
  - `css/document.css`: printable booking document (`document.html`), including the A4 print rules
- No inline `<style>` and no `style=""` attributes.
- `js/config.js` holds only the Project URL and the publishable key. Never put the service_role/secret key or the DB password anywhere.

## Languages
- `js/i18n.js` loads first on every page. English text is the key: `t('Text {name}', { name })`; HTML text and attributes are translated automatically. Every new visible string needs a row with all 6 languages (en, th, it, vi, hr, es).
- The database keeps English values (status, mass type, title, tag); translate only when showing them (`statusName()`, `celebrantName()`, `t()`). Translated `<option>`s need an explicit English `value`.
- Dates use `DATE_LOCALE` (Thai with Gregorian years).

## Database rules
- `supabase/schema.sql` is the full schema and must stay re-runnable (`if not exists`, `drop policy if exists`, `create or replace`).
- For a project that already exists, also add a numbered snippet (`supabase/00N_*.sql`) that the owner pastes into the SQL Editor.
- Real security is RLS plus explicit GRANTs. Client-side checks are UX only.
- Users cannot UPDATE `profiles`, so they cannot promote themselves. Self-service changes go through narrow `security definer` RPCs that touch only the caller's row, e.g. `set_my_avatar`, `cancel_my_booking` (own, upcoming, sets `Cancelled`).
- `reset_password()` updates `auth.users` directly (no email exists) and refuses administrators; `must_change_password` sends the user to `account.html`.
- Storage: users write only inside their own `<uid>/` folder (`mass-photos`, `avatars`).
- Username login maps to `<username lowercase>@spb-pmb.local`.

## Debugging the live site
- Probe Supabase read-only with the publishable key before guessing:
  - `POST /rest/v1/rpc/<fn>` returning PGRST202 means the function was never created.
  - `GET /storage/v1/object/public/<bucket>/x` returning "Bucket not found" means the bucket is missing.
  - Either one usually means the owner has not run a `00N_*.sql` snippet yet.
- When server setup is missing, the error message must say so. A generic "Try again" leaves the owner stuck.

## Design: "Vespers"
- Palette (St. Peter's at dusk): Marble `#F6F5F9`, Tiber Night `#1E2235`, Vespers `#4B3A78`, Lamplight `#D9A441`, Rose `#B4506C`.
- Status colours: Pending violet, On review rose, Approved green, Rejected red, Cancelled grey.
- Fonts: Marcellus (headings) + Alegreya Sans (UI).
- The round-arch motif appears only on the landing "Next Mass" panel and the auth card.
- No all-caps eyebrows. Keep the footer line "not affiliated with the Holy See".
- Copy is plain, sentence case, and says what each action does.

## Before shipping
- `node --check` every JS file.
- Cross-check that the ids the JS uses exist in the HTML.
- Test schema changes on PGlite.
- Screenshot desktop and ~477px mobile.
- Commit, push, then confirm the Pages build finished and the URLs return 200.
- In the summary, tell the owner (Thai) which SQL they must run.

## When a round of work is done
End with a project recap in Thai:
- current state and where it lives
- what changed
- what was and wasn't tested live
- a checklist of what the owner still has to do
- ideas not built yet
