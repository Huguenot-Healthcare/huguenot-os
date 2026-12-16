# Huguenot OS: project handoff

Written 16 Dec 2026 (KST) for a fresh Claude session on a new Claude account. Read this first, then the repo README. It replaces the old project memory, which does not move with the account. Everything here was true on 16 Dec 2026; verify anything that may have changed (deploy state, SQL applied) before acting on it.

No secret values appear in this file. Only secret NAMES.

---

## 1. What this is and who it is for

**Huguenot OS** is a custom all-in-one company operating system for **Huguenot Healthcare** (Korean pharma distribution to clinics) and its sister business **Huguenot Equity Partners** (real estate, clinic marketing). It combines projects (agile boards, optional sprints), tasks with propose-and-accept assignment, company goals, a CRM (the center of the OS), an invoice checker, meetings and notes, docs and files, Slack-style channels, roles and duties, a company calendar, checklists (playbooks), and AI features (meeting notes to tasks, insights, a morning "Today's focus", and a personal assistant per person).

**Owner of this project:** Jack (GitHub `jackelamen`). Jack is the external Creative Director (branding, org, systems, website), not the CEO. He will hand the OS to the company later, which is why every service sits on the company Google account.

**Team** (person ids used everywhere in the data):

| id | Name | Role |
| --- | --- | --- |
| `gscho` | 조광수 Gwangsu Cho | Registered owner, Sales and Management, existing-clinic channel. Approves supplier payments, pricing, contracts. KPIS/NIMS legal responsible person. |
| `jwsong` | 송정우 Jungwoo Song | Co-operator, BD and Strategy, new-clinic opening channel. Co-signs payables above an amount still TBD. Backup for Sunkyung. Handles orders/purchasing until she starts. Equal to Gwangsu (no reporting line). |
| `sklee` | 이선경 Sunkyung Lee | Pharma distribution operations (orders, purchasing, SIMS ERP, KPIS/NIMS, month-end, CSO). Joins end Jan or Feb 2027. |
| `cspark` | 박창수 Changsoo Park | Logistics support and hospital marketing. Joined 9 Dec 2026. |
| `jack` | Jack | Creative Director, admin of the OS. |

Business background: project file `Huguenot_Business_Strategy_Jack_Revised.html` (Rev 1.1, 1 Dec 2026). If it did not move with the project, ask Jack for it.

---

## 2. Jack's vision and standing rules (follow these without asking)

**Vision.** An all-in-one business OS where all staff work together toward company goals. Top priorities: user-friendliness, clear workflow and hierarchy, enterprise production quality. Think as a CEO who is also an enterprise IT developer: streamline the business so it reaches goals faster and more organized. Do not add restrictions that slow a five-person team.

**Working rules**
- **Push straight to `main`** without asking (OK'd 7 Dec). Vercel deploys every push to main.
- **Do not ask Jack's opinion on decided items.** Decide and push yourself (8 Dec). Report what you did.
- **Defer operational business details** (payment terms, SIMS or bank export formats, pipeline stage names, co-sign amount, reporting lines for Sunkyung and Changsoo) to **Gwangsu and Jungwoo** at their OS review. Do not block on them: keep guesses clearly marked in the app (the bilingual "검토 질문" review cards in CRM and Invoice checker hold these questions).
- **Never use em dashes**, anywhere: chat, code, UI, docs, even as empty-cell placeholders (use an en dash for empty cells).
- **US English spelling.**
- **Live database changes:** Claude's `apply_migration` and secret-creation prompts never reached Jack from threads, so for SQL give Jack the file plus the SQL editor link (`https://supabase.com/dashboard/project/hqqizsarsphtdzjtvggk/sql/new`) and verify afterwards with `execute_sql`. Never put secrets in chat or the repo.
- Audit in a local demo copy (config routed empty). Never press "Reset and load sample" on the live shared site.

**Product decisions**
- **Language:** the official UI is **Korean by default with an English toggle** (한/EN button). Jack builds and reviews in English only so he can read it. Currently `DEFAULT_LANG = 'en'` in `app/i18n.js` ("English until done, then Korean"); flip it to `'ko'` once every page is translated. Every new UI string needs a Korean entry (see section 7, i18n).
- **Permissions:** members edit only their own items (owner, assignee, creator, author, attendee) plus unowned items; anyone comments. Assigning a task to someone else is a **proposal** they accept. **Admins edit anything** and assign directly. The affected member is **always notified**. Checklist (playbook) steps are the one exception: they go straight to their owner.
- **Goals:** simple, big-picture, **admin-edit only**; everything feeds them (projects via `goalId`, CRM pipelines, playbooks). Up to 3 measures with auto sources. No weekly check-ins.
- **CRM is the center of the OS.**
- **Roles and duties must be editable** in-app by admins. Show plain-language columns, not RACI letters.
- **Teams are hidden** (`config.teams=false`) until the company grows; projects with members and dashboards cover it. Data is kept.
- **Sprints off** (`config.sprints=false`), **story points off** (`config.storyPoints=false`). Data kept.
- **Home:** Me and Project views show only what the user is attached to. Company view and the sidebar Projects list show everything. Home (daily summary) and the Tasks page stay separate.
- **Obvious UI:** no dropdowns that switch views. Use visible buttons, segments, chips, avatar filters.
- **Sidebar** nests projects (Jack likes this from his own app xPM).
- Activity is out of the sidebar (hidden module reached via "All activity").

**Design rules**
- Apply the skills **anthropic-skills:satori** and **anthropic-skills:no-ai-slop** to all UI work. **Not monotone.**
- Bar: at least as polished as Jack's own app **xPM**, but do not look like it (navy plus gold was rejected as too close).
- Current palette: **near-black sidebar** `#0b0c0f` (`--side-mark #6f8cff`), canvas `--bg #e8ebf0` so white cards stand out, **cobalt** `--accent #2445d4` primary, **teal** `--sky #0f8f86` for progress, **persimmon** `--brass #f2643d` for counts and today. Red/amber/green only as status signals. Fixed person colors via `ui.personColor`.
- Font: **Wanted Sans Variable**, self-hosted in `app/fonts/wanted-sans`.
- Cards radius 14, soft shadow. One `.figs` strip, not rows of KPI tiles. No plain tables in CRM or Invoice checker (card lists, timelines, grouped lists). No card stripes, no pill for a default status, no restated page subtitles, no greetings, "x of y" not "x / y", sentence-case labels.
- Rules also live in the DESIGN README at the top of `app/core.css`.
- QA every route and **every tab of every page** (Jack checks them all) at 1440, 1024 and 390 wide, in English and Korean.
- Module CSS must be prefixed. Avoid global class names already in core: `.tm`, `.who`, `.tw` (sidebar twisty), `.act`. Use `--ok` (there is no `--good`).

---

## 3. Architecture and hosting

| Piece | Where |
| --- | --- |
| Code | GitHub `jackelamen/huguenot-os` (private), branch `main` |
| Web hosting | Vercel, static site, no build. Every push to `main` deploys. Production URL `https://huguenot-os.vercel.app`. Moved to the company account on 8 Dec (the old note said project `huguenot-os`, id `prj_ZzYJoZluJqulJtsuWgCvQIMKoI7k`; check the id in the company Vercel team). Future domain: huguenot.co.kr. |
| Database, auth, storage, functions | Supabase project ref **`hqqizsarsphtdzjtvggk`** (URL `https://hqqizsarsphtdzjtvggk.supabase.co`), owned by the **company account** |
| Company Google account | **huguenothealthcare@gmail.com**: owns Supabase, Vercel, the Anthropic API account, Apps Script projects, the Drive folders and the "Huguenot OS" Google Calendars |
| AI | Anthropic API, **Claude Haiku 5.5** (Sonnet 5.5 planned for a weekly digest). Monthly budget guard in Settings > AI (default $10). |

**Stack.** Plain HTML, CSS and JavaScript. `index.html` lists every script. `app/core.js` = data store, people, UI helpers, router, search, sign-in. Each `modules/*.js` is a classic script calling `HHOS.register({ id, label, group, order, icon, mount(el, ctx), sample })`. The README documents `ctx` (store, people, me, params, ui helpers).

**Data.** Demo mode (empty `app/config.js`) = localStorage with sample data. Shared mode = Supabase table `records` (`coll`, `id`, `data jsonb`) plus a few real tables. `app/config.js` already holds the live URL and the publishable (public) key, which is safe to publish because RLS protects everything.

**Access.** Sign in with Google or a 6-digit email code. Only emails in `public.members` (role admin, member or viewer, linked to a person id) can read or write; RLS enforces it. **Permission rules exist twice and must match:** `blockedReason()` in `app/core.js` and the `records_guard()` trigger in `supabase/schema.sql`.

**Repo layout**
```
index.html, sw.js, manifest.webmanifest, offline.html, vercel.json, icons/
app/            config.js, core.js, core.css, i18n.js, attachments.js, drag.js, push.js, pwa.js, fonts/, vendor/supabase-2.88.0.js
modules/        one file per module (list in section 4)
supabase/       schema.sql (run whole, idempotent), schedule.sql (pg_cron jobs), migrations/*.sql, config.toml (verify_jwt off for all functions)
supabase/functions/  ai-ask, ai-insights, ai-meeting-extract, notes-intake, calendar-sync, drive-files, push; _shared/ (rules, shared with browser and tests); _prompts/
tools/apps-script/   notes-intake.gs, calendar-sync.gs, drive-files.gs, appsscript.json (run in the company Google account)
docs/           ai-setup.md, calendar-setup.md, drive-setup.md, push-setup.md, channels.md, task-files.md, HANDOFF.md
qa/             tests and Playwright scans (section 7)
```

---

## 4. Modules (browser side)

| Module | File | Notes |
| --- | --- | --- |
| Home | `modules/home.js` | Views Me / Project / Company (Team hidden). "Today's focus" (오늘의 핵심) is the solid cobalt hero card, Hide/Show remembered per person. Show completed toggle on Me. |
| Inbox | `modules/inbox.js` | Requests, notifications, AI suggestions, Needs attention (insights). |
| Tasks | `modules/tasks.js` + core | Read-only task view (`ui.taskModal`) with Mark done and Edit (`ui.taskEdit`). Start/end time, duration. Drag to reschedule (`app/drag.js`). Files on tasks (`app/attachments.js`). |
| Calendar | `modules/calendar.js` | Month/Week/Day/List buttons, drag and resize. Korean public holidays hardcoded for **2026 and 2027 only: add 2028 before end of 2027**. Time off `cal_away`, company days `cal_events`. `window.HHOS_CAL`. Show completed chip. |
| CRM | `modules/crm.js` | Center of the OS. `crm_accounts`, `crm_contacts`, `crm_activities`. Pipelines `sales` (gscho) and `opening` (jwsong) on account.pipeline/stage; extra lanes `cso` and `marketing` in `account.lanes`. Next action = one linked task. Card lists, stage stepper, timeline. |
| Goals | `modules/goals.js` | Admin-only writes. `window.HHOS_GOALS` shares the maths. |
| Invoice checker | `modules/invoices.js` | `inv_invoices`, `inv_prices` (with effectiveFrom), `inv_settings` (coSignAbove for Jungwoo co-sign). Tabs: All, Aging, Contract prices, Review, Import, Settings. Guesses (terms, tolerances, SIMS CSV columns) marked for Gwangsu/Jungwoo. |
| Month-end / Checklists | `modules/playbooks.js` | Templates `new_account` (starts when a CRM account reaches Trading) and `month_end`. Routes `#close`, `#playbooks` (admin editor). Steps become normal tasks. |
| Projects | `modules/projects.js` | members[], parentId (sub-projects, nested in sidebar), goalId. Default tab Dashboard. `window.HHOS_PROJECTS`. |
| Meetings | `modules/meetings.js` | endTime, place. AI panel per meeting. |
| Channels | `modules/chat.js` | Slack-style composer saved as markdown, reactions (`chat_reactions`), threads (parentId), files, private invite-only channels (admins do not see them unless invited). Doc: `docs/channels.md`. |
| Roles and duties | `modules/roles.js` | Admin-editable (`roles_*` collections). `window.HHOS_ROLES`, `#roles/<personId>`. |
| Docs and files | `modules/docs.js` | Edit, replace file, delete with confirm (owner, creator or admin). |
| Settings | `modules/settings.js` | Section rail `#settings/<key>`. Personal: me, display, alerts, assistant, calendar, learn. Company admin: people, checklists, ai, sync, data. Add a card via SECTIONS + SEC. Cog `#setbtn` in the top bar; account menu on the avatar. |
| Walkthrough | `modules/tour.js` | 15 chapters, 44 steps for an admin. Anchors on selectors; update STEPS if you rename one. Lights the matching sidebar item. |
| Tutorials | `modules/tutorials.js` | Hands-on, in practice mode (`HHOS.store.practice`) so nothing is saved. CRM, Goals, Projects, Assistant. Jack wants Invoice checker, Meetings and AI tutorials next. |
| AI suggestions | `modules/ai.js` | Meeting panel, Inbox > AI suggestions, Settings > AI (`#ai`). |
| Insights | `modules/insights.js` | Needs attention list and Today's focus. |
| Assistant | `modules/ask.js`, `modules/assistant.js`, `modules/reminders.js` | Floating launcher bottom right (chat window, tabs Chat and Reminders), soul and memory editor `#assistant`, reminders with pop-ups. |
| Google Calendar | `modules/gcal.js` | Settings card (personal switches and company sync). |
| Teams | `modules/teams.js` | Hidden while `config.teams=false`. |
| PWA | `sw.js`, `app/pwa.js`, `manifest.webmanifest` | **Bump `VERSION` in `sw.js`** (now `v3-2026-12-13`) whenever sw.js, its precache list or an icon changes. |
| Push | `app/push.js` | Per-device opt-in in Settings > Notifications. |

---

## 5. AI and server features

All edge functions run with **verify_jwt off** (`supabase/config.toml`) and check callers in code (signed-in member via JWT, `x-intake-secret` for Apps Script, or the cron secret). Core AI rule: **AI never writes real records**. It writes suggestions or proposals; a person confirms, and the browser writes through normal permissions. Evidence quotes required, blanks over guesses, no outbound sends, never touch SIMS/KPIS/NIMS.

| Feature | Function | Shared code | Status |
| --- | --- | --- | --- |
| v2.0 Meeting notes to suggestions | `ai-meeting-extract`, `notes-intake` | `_shared/core.ts`, `pipeline.ts`, `llm.ts`, `db.ts`, `_prompts/meeting_extract.ts` (v2) | Live, confirmed by Jack 8 Dec |
| Notes intake | Apps Script `notes-intake.gs` (company account) | | Live. Granola free plan: Share > Send via email to **huguenothealthcare+notes@gmail.com**, or drop files in Drive folder **회의록 수신함**. No paid Granola, no Granola API. |
| v2.1 Insights + 07:50 KST Today's focus | `ai-insights` (actions `scan`, `brief`) | `_shared/insights.js` (13 rules, no AI), `insights_run.ts`, `_prompts/morning_brief.ts` | Live 9 Dec. pg_cron: scan every 15 min, brief 22:50 UTC Sun to Thu. The 07:50 notification text still says "morning briefing"; change it on next redeploy. |
| v2.2 Ask the OS | `ai-ask` | `_shared/ask.js`, `ask_run.ts`, `_prompts/ask.ts` | Reads with the asker's JWT so RLS applies. Q and A not stored server-side. 60/person/day. |
| v2.3 Personal assistant | `ai-ask` | `_shared/assistant.js`, `_shared/when.js` (EN+KO time parsing, KST) | Soul and memory in `public.assistant_notes` (owner-only, admins excluded). Proposals: task, reminder, task_update, crm_log, memory, soul, request, **project** (new, see open items). Assistant-to-assistant requests in `asst_requests`. Default name 아리 / Ari. |
| Google Calendar sync (one way, OS to Google) | `calendar-sync` | `_shared/gcal.js` | Apps Script `calendar-sync.gs` in the same Apps Script project as notes-intake. Calendars "Huguenot OS" and "Huguenot OS · 개인 알림". Doc: `docs/calendar-setup.md`. |
| Company Drive for task files | `drive-files` | `_shared/drive.js` | Apps Script `drive-files.gs` deployed as web app. Falls back to Supabase Storage. Doc: `docs/drive-setup.md`. |
| Push notifications | `push` (actions key, test, notify, tick) | `_shared/push.js`, `_shared/webpush.js` (pure Web Crypto VAPID + aes128gcm) | Function deployed. Doc: `docs/push-setup.md`. |

**Secret names** (Supabase > Edge Functions > Secrets; values only in Supabase, never in chat or repo):
`ANTHROPIC_API_KEY`, `INTAKE_SECRET`, `DRIVE_SCRIPT_URL`, optional `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` (otherwise auto-created in vault `push_vapid`). Supabase provides `SUPABASE_URL`, `SUPABASE_SECRET_KEYS`, `SUPABASE_PUBLISHABLE_KEYS` (legacy `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY` as fallback). Vault secrets: `ai_cron_secret` (checked by RPC `public.ai_cron_ok`), `push_vapid`.

**Apps Script properties** (company account, script.google.com): `INTAKE_URL`, `INTAKE_SECRET`, optional `FOLDER_ID`, `DRIVE_ROOT_ID`, and `SHARED_BY_OS` (kept by the calendar script). Jack pastes Apps Script changes himself.

**Data stored in `ai_settings`:** `main` (switches, budget), `pickup` (last mail/Drive check, driveReport), `insights` (finance lead, co-signer, thresholds), `calendar`, `calsync`.

### How to deploy an edge function

Option A, Supabase CLI (Jack's machine, signed in to the company account):
```
npx supabase login
npx supabase functions deploy <name> --project-ref hqqizsarsphtdzjtvggk --no-verify-jwt
```

Option B, the Supabase connector in Claude (must be signed in with **huguenothealthcare@gmail.com**). The connector needs the code inline and cannot resolve imports from other folders, so bundle the function into one file with esbuild, then deploy that file as `index.ts`:
```
npx esbuild supabase/functions/<name>/index.ts --bundle --format=esm --platform=neutral \
  --external:'npm:*' --charset=utf8 --outfile=/tmp/<name>/index.ts
```
(Earlier deploys also used `--minify-whitespace --minify-syntax`; the ai-ask v2 deploy was non-minified, about 51 KB.) The repo source stays the source of truth. Without bundling, send every imported file (`<fn>/index.ts` plus `_shared/*` and `_prompts/*`) each time.

Limits of a cloud Claude session: it cannot reach `*.supabase.co` or `huguenot-os.vercel.app` over HTTP (proxy 403), so live checks go through `execute_sql` (for example `select public.ai_cron_call('scan')`, then read `net._http_response`) or Jack trying it in the app.

---

## 6. Database

- `supabase/schema.sql` is the whole schema, safe to re-run. It holds `records`, `members`, RLS, `records_guard()`, the `files` Storage bucket and policies.
- `supabase/schedule.sql` turns on pg_cron and pg_net and adds the AI jobs (needed before push).
- `supabase/migrations/` holds each later change as a separate file (also folded into schema.sql where noted). Test SQL locally on Postgres 16 with a stubbed `auth` schema before sending it.
- Files: private Storage bucket `files` (`tasks/<taskId>/`, `chat/<channelId>/`, docs). Storage keys must be ASCII. Signed links last one hour. 25 MB per file.

Key collections in `records`: `tasks`, `projects`, `sprints`, `goals`, `meetings`, `docs`, `chat_channels`, `chat_messages`, `chat_reactions`, `people`, `notifications` (private to/from), `activity` (append-only log), `crm_*`, `inv_*`, `pb_templates`, `pb_runs`, `pb_settings`, `roles_*`, `cal_away`, `cal_events`, `reminders`, `asst_requests`, `task_files`, `push_prefs`, `gcal_prefs`, `tour_progress`, `tutorial_progress`, `insights`, `ai_briefings`, `ai_suggestions`, `ai_runs`, `ai_settings`, `crm_review`, `inv_review`.

---

## 7. QA and tests

- Server logic tests: `node --experimental-strip-types qa/ai.test.mjs`, and likewise `ask`, `assistant`, `insights`, `when`, `drive`; `node qa/gcal.test.mjs`, `node qa/push.test.mjs`.
- Korean coverage: `node qa/static-scan.js`, `node qa/tpl-scan.js`, `node qa/i18n-scan.js out.json`. In the browser, Korean mode: `HHOS_I18N.missing()`. Add translations to the `KO` table in `app/i18n.js` or a pattern to `PATTERNS`; inline strings use `ui.tr(en, ko)`. Sample data stays English.
- Screens: `qa/settings-shots.js`, `qa/docs-shots.js`, `qa/done-shots.js`, `qa/tutorials-run.js` (prints STORE UNCHANGED). `qa/serve.js` serves the repo through Playwright routing (a background python server is blocked in cloud sessions).
- Chromium and Playwright are preinstalled in cloud sessions. For push checks use `chromium.launch({ channel: 'chromium' })` on localhost.
- Walkthrough check: run `HHOS_TOUR.start({})` and click `[data-next]` through every step.

---

## 8. Connectors and access the new account must set up

| Connector / access | Why | How |
| --- | --- | --- |
| **GitHub** | Read and push `jackelamen/huguenot-os` | Connect GitHub on claude.ai and install the Claude GitHub App on the repo; add the repo to the new project. |
| **Supabase** | Run SQL checks, deploy functions, set secrets | Connect it signed in as **huguenothealthcare@gmail.com** (the company account owns project `hqqizsarsphtdzjtvggk`). On 16 Dec it was signed in to Jack's personal account, which cannot see the project. |
| **Vercel** | Check deploys and logs | Connect with the company account (the site moved there 8 Dec). |
| Google Drive / Calendar / Gmail (optional) | Check the notes inbox, Drive folder, calendars | Use the company account if connected. |
| Granola (optional) | Meeting notes | Not needed: notes arrive by email or Drive. |

Also recreate the project memory: save the standing rules in section 2 into the new project's memory so every thread sees them.

---

## 9. Open items as of 16 Dec 2026

1. **Deploy `ai-ask` (assistant creates tasks and projects).** Code is on main in commit `201a5ef`: new `project` proposal (owner = asker, members notified, parent and goal, up to 8 first tasks), prompt `ask.v5`, open projects and goals in context, names accepted as ids, one nudge round when the model answers in plain text. Tests pass. **Not deployed** because the Supabase connector was on Jack's personal account. A ready bundle was saved at project file `huguenot-os/functions/ai-ask/index.ts`; if that file did not move, rebuild it with the esbuild command in section 5. After deploy, ask Jack to try "make a project for X with three tasks" in the assistant.
2. **SQL sent to Jack but never confirmed applied.** Check each with `execute_sql` before assuming:
   - `supabase/migrations/2026-12-09-private-channels.sql`: until applied, "private" channels are visible to all members. Check: does function `chat_visible` exist?
   - `supabase/migrations/2026-12-09-push.sql`: until applied, push does nothing. Check: does table `push_subscriptions` exist, and cron job `hhos-push-tick`?
   - `supabase/migrations/2026-12-09-reminders.sql`: until applied, teammates' reminders are readable by all members (the UI filters). Check for trigger `reminders_guard`.
   - `supabase/migrations/2026-12-13-doc-files.sql`: storage delete policy for replaced or deleted doc files (without it, orphaned files remain; harmless).
   - `supabase/migrations/2026-12-09-assistant-requests.sql`: assistant-to-assistant requests rules (the assistant SQL itself is confirmed applied).
   - Confirmed applied: `2026-12-08-task-files.sql`, `2026-12-09-assistant.sql`, AI v2.0 and v2.1 setup.
3. **Blocked threads waiting on Jack** (carry them into the new project):
   - **Push notifications:** paste `push.sql`, then each person turns it on per device and tests on iPhone (Home Screen app, iOS 16.4+) and Mac.
   - **Channels:** paste the private-channels SQL. Decision made: admins do not see private channels unless invited (one-line change in `chat_visible()` if Jack wants otherwise).
   - **Task view and calendar:** redeploy `calendar-sync` so timed tasks reach Google Calendar (auto mode blocked it on 9 Dec). Bundle was at project file `huguenot-os/functions/calendar-sync.js`. Also confirm Jack ran the calendar Apps Script setup (`setupCalendar`).
   - **Company Drive storage for task files:** Jack must add Supabase secret `DRIVE_SCRIPT_URL` (the Apps Script web app `/exec` URL he already created) by hand, then attach a file to test. Also add each member's Google email to the Shared Drive as Viewer.
4. **Done recently:** Show completed toggle (`427967a`, 15 Dec): Calendar, project Dashboard, Home Me. Docs and files edit/delete (`940b9a2`, 13 Dec).
5. **For Jack, not urgent:** Anthropic Console spend limit; Korean quality test of meeting extraction on 3 real meetings; privacy notice listing processors (Anthropic, Google, Supabase, Vercel); flip `DEFAULT_LANG` to `'ko'` when translation is complete.
6. **Next ideas already requested by Jack:** tutorials for Invoice checker, Meetings and AI; receipt OCR upload that turns receipts into OS data (once he has sample receipts); AI roadmap v2.3 visit log + translation, v2.4 weekly digest and goal notes, v2.5 invoice reading and month-end; workflow candidates: approvals (결재) in Invoice checker, opening D-day timeline, typed issues (recall, 약가변경, claims). Add Korean holidays for 2028 before end of 2027.
7. **Waiting on Gwangsu and Jungwoo** (in-app review cards): CRM stage names, payment terms (guess: end of next month), invoice tolerance (₩10) and duplicate window (7 days), SIMS and bank CSV columns, co-sign amount, stand-in rule (Sunkyung to Jungwoo until 2027-02-01 is a guess).

---

## 10. Reference documents from the old account

These were Claude artifacts on the old account and may not open from the new one; ask Jack to share or re-export them if needed:
- AI automation plan for v2 (7 Dec)
- Tailoring the workflow to the business (7 Dec)
- Shared and personal Google Drive storage plan (9 Dec)

Everything needed to continue is in this file and the repo docs.
