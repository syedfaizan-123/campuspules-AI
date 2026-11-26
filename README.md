# CampusPulse AI

**One campus. One platform. Smarter solutions.**

CampusPulse AI is a smart campus operations and student assistance product. This repository contains the **Phase 1 snapshot**: a production-shaped Next.js foundation, a distinctive “Organic Digital Campus” design system, signed demo authentication, role-based dashboards, and honest interactive previews of the map, lost & found, and issue-reporting surfaces.

> **Phase 1 is a demo, not a deployed service.** It uses clearly labeled sample data from `src/lib/demo-data.ts`. No database is connected, nothing is submitted, and no uploaded image is stored.

---

## What works in Phase 1

- **Organic Digital Campus design system** — warm ivory canvas, deep forest chrome, Swiss grid, hairline rules, restricted radii, and pulse-orange used only for attention. See `design-system/campuspulse-ai/MASTER.md`.
- **Editorial login** with email/password or one-click demo role buttons.
- **Signed, HttpOnly session cookie** with an HMAC signature; the role is resolved server-side from the signed user id, never from a client-supplied role.
- **Server-side route guards** for the three role dashboards.
- **Role-switcher and sign out** in the app shell, with mobile navigation and a collapsible desktop sidebar.
- **Student workspace** with issue overview, quick actions, map/lost-found entry points, and activity feed.
- **Administrator workspace** with a priority board, operations snapshot, evidence block, and issue table with working search/status filters.
- **Maintenance workspace** with a work queue, searchable/filterable task cards, and expandable detail rows.
- **Campus map preview** with building labels, 44px markers, priority colors, search, status filters, and selected-report details.
- **Lost & found workspace** with Lost / Found / Matches tabs, category + text filters, evidence-based match explanations, and a local-only image board.
- **Five-step report preview** with photo selection, description, category, location, suggestion review, and inline validation.
- **Profile page** and role-aware navigation.
- **Night theme** toggle in the header and on `/login`. Day theme remains the default.
- Reduced-motion support, visible focus states, large touch targets, and responsive layouts from 375px upward.

---

## Quick start

Requirements: Node.js 20+ and npm 10+.

```bash
git clone https://github.com/syedfaizan-123/campuspules-AI.git
cd campuspules-AI
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. You will be redirected to `/dashboard`, then to your role's home page after sign-in.

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Student | `student@campuspulse.demo` | `Campus@2026` |
| Administrator | `admin@campuspulse.demo` | `Campus@2026` |
| Maintenance | `staff@campuspulse.demo` | `Campus@2026` |

You can also use the **one-click demo role** buttons on `/login` or in the sidebar.

### Environment

`.env.example` contains the only two variables used in Phase 1:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/campuspulse?schema=public"
SESSION_SECRET="replace-with-a-long-random-string"
```

- `SESSION_SECRET` should be set to a long random value in any deployed environment. A dev-only fallback exists so the demo runs without setup.
- `DATABASE_URL` is not read by Phase 1 screens. It is present for the Prisma schema and Phase 2.

Never commit `.env.local` or any real credential.

---

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Any | Redirects to `/dashboard` |
| `/login` | Public | Email/password or demo role sign-in |
| `/dashboard` | Signed in | Redirects by role to `/student`, `/admin`, or `/staff` |
| `/student` | `STUDENT` | Student overview |
| `/admin` | `ADMIN` | Campus operations overview |
| `/staff` | `MAINTENANCE` | Maintenance work queue |
| `/profile` | Signed in | Profile and access summary |
| `/map` | Signed in | Interactive campus map preview |
| `/lost-found` | Signed in | Lost/found browser and local image board |
| `/report` | Signed in | Five-step report flow preview |

Navigation items differ by role; server guards protect the three role dashboards.

---

## Theme

The day theme is the original Forest/Ivory palette. The night theme swaps semantic CSS tokens on `[data-theme="dark"]`:

- dark canvas and elevated surfaces
- chalk-light rail/hero panels so navigation and marketing copy stay legible
- dedicated `--color-rail*` tokens for text on inverted surfaces

The toggle lives in the app header and on `/login`. The choice is saved under `localStorage.campuspulse-theme` and applied before paint to avoid a flash. This is a client-side preference only; there is no server-side theme cookie yet.

---

## Project structure

```text
campuspulse-ai/
├── design-system/campuspulse-ai/   Design-system master, tokens, and brand overrides
├── prisma/schema.prisma            Full normalized Phase 2 data model (not yet connected)
├── public/campuspulse-mark.svg     Brand mark
├── src/app/
│   ├── (auth)/login                Editorial login and demo role login
│   ├── (app)                       Protected shell and workspace pages
│   ├── actions/auth.ts             Login, demo login, and logout server actions
│   ├── globals.css                 Design tokens, night theme, shared utilities
│   └── layout.tsx                  Root layout and pre-paint theme script
├── src/components/
│   ├── auth                        Login form
│   ├── dashboard                   Pulse strip, map, tiles, tables, match evidence, report flow
│   ├── layout                      Responsive app shell, sidebar, and topbar
│   └── ui                          Button, badge, empty state, progress bar primitives
├── src/lib/
│   ├── demo-data.ts                Clearly labeled Phase 1 sample data
│   └── session.ts                  Signed session, role guards, credential verification
├── .env.example                    Environment template
└── README.md
```

---

## Design rules

- Lucide icons only; no emoji icons.
- Hairline rules and restrained radii; no glassmorphism or heavy card shadows.
- No rainbow or purple gradients; orange is reserved for attention.
- Editorial type scale: 48px page titles, 24px section titles, 16px list/card titles.
- Minimum 44px touch targets for interactive controls.
- No horizontal overflow at 375px, 701px, 1024px, or desktop widths.
- Motion respects `prefers-reduced-motion`.

The generated palette from the UI/UX skill work is overridden by the user-authoritative brand palette. The applied tokens live in `src/app/globals.css`; `tokens.css` in the design-system folder is reference-only.

---

## Verification

```bash
npm run lint
npm run build
npx prisma validate   # requires DATABASE_URL in .env.local
npx prisma generate
```

`npm run build` uses Turbopack and currently generates all 14 static/dynamic pages successfully.

---

## Phase 1 limits — intentional

- No database is provisioned. Every screen reads `src/lib/demo-data.ts`; Prisma is schema-ready for Phase 2 migrations and seed.
- Authentication is a demo-only signed cookie with one shared demo password. Replace it with production auth before deployment.
- The dev fallback session secret is not production-safe. Set `SESSION_SECRET`.
- Map markers, matches, filtering, selection, and the report flow work as previews, but no ticket, claim, image, or status change is stored.
- Report photo selection and Lost & Found image uploads are browser-local previews only.
- Item photos are clearly marked `Photo pending` unless a local preview is attached in the image board.
- Heatmaps, recurrence trends, live AI classification, and notifications require accumulated real data and arrive with the live service.
- The night theme is client-side only. Older browsers without `color-mix()` may see light-value alpha fallbacks on some translucent surfaces.
- Dependency audit currently reports advisories in transitive Next/Prisma packages; major upgrades are deferred until Phase 2 planning.

---

## Phase 2 roadmap

1. Connect Prisma to PostgreSQL with migrations and seed data.
2. Replace demo auth with production authentication.
3. Implement real issue reporting, image upload, complaint IDs, and status timelines.
4. Add admin assignment and staff work updates.
5. Add evidence-based lost & found matching with real ownership privacy rules and claim workflows.
6. Add heatmaps, recurrence trends, notifications, and live classification only after real data exists.
7. Promote the theme preference to a server-side cookie if cross-device consistency is required.

---

## Status

Phase 1 foundation and UI are complete and verified. Live workflows are intentionally not implemented.
