# Manas Kumar Rath — portfolio (V1 & V2)

Two complete, independently designed portfolio versions for **Manas Kumar Rath**, AI & Technology Advisor and Generative AI & Agentic AI Consultant:

| Route | Version | Design |
| --- | --- | --- |
| [`/`](http://localhost:3000/) | **V1 — 3D desk-lamp portfolio** | Dark stage with a real-time Three.js desk lamp and five color-coded hanging pull cords. Pulling a cord switches on the lamp and opens one of five panels; the Solutions panel launches a modal with 10 interactive technology simulators. |
| [`/v2`](http://localhost:3000/v2) | **V2 — interactive build** | Dark, yellow-accent typographic hero that 18 animated cursor agents assemble on screen. |
| [`/v2/advisor`](http://localhost:3000/v2/advisor) | **V2 — advisory brief** | Warm ivory editorial document: serif display type, rust accent, numbered sections and a scroll-spy header. |

V2 is the earlier Next.js portfolio moved under `/v2`; V1 is the React/Next/TypeScript conversion of the standalone `lamp_index.html` prototype (kept untouched at the repo root as the reference implementation). Both versions share the same verified content, but they are separate pages with their own layouts, components, styles and metadata. A cross-link in every version's header switches between V1 and V2.

**Redirects** (permanent, configured in `next.config.ts`):

| Old URL | New URL |
| --- | --- |
| `/advisor` | `/v2/advisor` |
| `/advisor/:path*` | `/v2/advisor/:path*` |
| `/v1` | `/` |

All personal content is taken from the public portfolio at **[mkrath.com](https://www.mkrath.com/)**. Nothing is invented: no achievements, statistics, projects, URLs or contact details were made up. See [Verified content](#verified-content).

Built with Next.js 16 (App Router, multiple root layouts), React 19, TypeScript, Tailwind CSS v4, Three.js 0.128.0, Framer Motion and Lucide icons. Fonts are self-hosted in `src/app/fonts/` — V1 uses Cormorant Garamond, Inter and JetBrains Mono; V2 uses Big Shoulders Display and Bricolage Grotesque (all SIL OFL). YouTube thumbnails and channel avatars are self-hosted under `public/youtube/`. The site makes no third-party requests at runtime.

---

## Quick start

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Open `/` for the 3D desk-lamp portfolio, `/v2` for the interactive build (press **Space** or click the play button to start), and `/v2/advisor` for the static editorial brief.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |

### Production

```bash
npm run build
npm start
```

### Deploying to Vercel

The repo is Vercel-ready with zero build configuration: import `mkrathfca/mkrprofile` in Vercel (the Next.js preset is auto-detected), or run `vercel` from the project root.

1. Push the project to `https://github.com/mkrathfca/mkrprofile` (branch `main`).
2. Import the repo in Vercel. No environment variables are required: canonical links, Open Graph/Twitter image URLs, JSON-LD, `robots.txt` and `sitemap.xml` derive their origin automatically from Vercel's system variables (`VERCEL_PROJECT_PRODUCTION_URL`, falling back to `VERCEL_URL`) — e.g. `https://mkrprofile.vercel.app`.
3. Optional: set **`NEXT_PUBLIC_SITE_URL`** (see `.env.example`) to override the origin with a custom domain such as `https://mkrath.com`.
4. Deploy. `public/og-image.png`, `public/og-advisor.png`, `public/favicon.svg`, the local fonts and all `public/youtube/` media ship with the repo, so there are no runtime external asset requests.

Local builds without any Vercel variables fall back to `http://localhost:3000`, which is only right for local development.

---

## V1 — 3D desk-lamp portfolio (`/`)

A faithful React conversion of `lamp_index.html` — no iframe, no static HTML embedding. The WebGL scene, cord physics, panels, modal and all ten simulators are TypeScript/React code under `src/v1/`.

**What you see and can do**

- **3D desk lamp** — a live Three.js WebGL stage (`src/v1/lib/lampEngine.ts`) with the lamp rig, animated light beam and insects. Drag anywhere on the stage to rotate the lamp 360° horizontally and vertically; double-click or use the readout pill to ease the view back to its home angle.
- **Five hanging pull cords** — About (cyan), Advisory (orange), Solutions (yellow), Research (green) and Skills (gold ring). Cords are SVG elements projected from the 3D lampshade rim, so they follow the lamp as it rotates. Each has spring-physics drag: pull it on touch/mouse, or focus it and press `Enter`/`Space`.
- **Lighting the lamp** — pulling a cord switches the lamp on, lights the matching panel and picks a new random hue from ten beam colours, with a synthesized switch click (WebAudio, no audio files). `Lights Off` returns the stage to its unlit state.
- **Quick-select legend pills** — the five pills under the lamp base jump to the same panels (they yank the matching cord) and work without touching the lamp.
- **Five panels**
  - **About** — profile, positioning, credentials, qualifications and bio.
  - **Advisory** — experience threads and advisory approach.
  - **Solutions** — all ten technology demonstrations with live search, category filters (All, IIoT, GenAI, Analytics, STEM), result count, an empty state with reset, and per-project cards.
  - **Research** — a scrollable panel headed *Research, Education & Media*: the Google Scholar research profile, applied AI research and STEM education streams, Research Interests and STEM demonstration lists, and four YouTube channel cards (with three self-hosted thumbnails each, avatars, channel and Sangeetayana links).
  - **Skills** — the four-group technology stack.
- **Project demonstration modal** — clicking any Solutions card opens a modal with four tabs: **Live Dashboard** (the interactive simulator), **Overview & Use Cases**, **Architecture & Data Flow** and **Technology Stack**. Backdrop click or `Escape` closes it (when the stage is expanded, `Escape` closes the modal first), and focus returns to the card that opened it.
- **Ten interactive simulators** — Seal-pot Monitoring, Energy Management System, CNC Machine Monitoring & OEE, Mobile Crane Fleet Operations, Multi-Knowledge-Base RAG, Agentic AI & Multi-Agent Orchestration, Intelligent Document Processing & OCR, Marketing Mix Modelling & ROI, Compressor/Transformer & SCADA Health, and the STEM Robotics Lab. Dashboards share a telemetry simulation engine with start/pause/reset controls and scenario buttons (normal / warning / critical) where applicable.
- **Expanded stage** — the stage card can be maximised; the layout reserves the original card height in the slot so the page does not jump, and the modal still works above it.
- **Unlit hint** — clicking the stage card while the lamp is off replays the cords' attention cue and updates the hint text.
- **Header** — wordmark title plus a top-right **Switch to V2** pill placed in the header flow (drops in-flow on narrow screens, never floating over content).

V1 uses its own root layout (`src/app/(v1)/layout.tsx`) with its own `<html>`/`<body>`, fonts, CSS (`v1.css`) and metadata (canonical `/`, Open Graph `url: "/"`, favicon).

---

## V2 — the interactive build (`/v2`)

The page is fully server-rendered, then assembled on screen by **18 animated cursor agents** — they wireframe layers, draw the giant `ADVISOR` wordmark, type the copy, pick the accent colour and finish with a cursor-particle finale that gathers in a ring around the primary contact button.

**What you see**

- **Boot overlay** — 18 cursors orbit the initials chip with a hint ("Press Space…" on desktop, "Tap and…" on touch).
- **Stage layer** — every layer gets a blue selection wire with corner handles and its pixel dimensions while it is being built.
- **Agents** — cursor arrows with role tags (type, layout, color, motion, copy, pixels) move along curved paths, switch to crosshair while wiring, to an I-beam while typing, and click with a ripple.
- **Accent colour picker** — once the hero is built, an agent samples the palette beside the name plate (yellow → red → mint → violet) and inks the page in the final accent.
- **Auto tour** — the page scrolls section by section while blocks build; pressing a scroll key, swiping or clicking a nav link hands control to you (manual mode).
- **Finale** — the contact block finishes with a particle swarm spelling `MANAS ♥ LET'S BUILD` and the 18 agents settle into a ring around the primary contact button.
- **Sound** — quiet WebAudio ticks, pops and a closing chord; no audio files. Starts only after a user gesture and can be muted.
- **Clean (focus) mode** — hides the agents, wires, finale canvas and HUD so you can simply read the page.

Hero content: "Hello, I'm **MANAS.**", the role line, the verified positioning statement, the `MKR` monogram disc, four credential stats, three current-focus entries, six selected demo cards, an **On YouTube** media section with four channel cards and 22 self-hosted thumbnails, the real timeline, the real technology stack and a contact block that links to mkrath.com plus the V2 advisory brief. The header and footer carry a **Switch to V1** link to `/`.

### Keyboard shortcuts

Shortcuts are ignored while typing in an input, textarea, select or content-editable element, and Space never scrolls the page while it controls the build. When a HUD button or link has focus, Space uses the browser's native activation instead.

| Key | HUD button | Action |
| --- | --- | --- |
| `Space` | blue play / pause | Start the build, pause/resume, or replay when finished |
| `R` | ↺ | Replay the whole build without reloading |
| `A` | Snail "Slow" | Toggle slow mode (0.5× ↔ previous speed) |
| `1` / `2` / `3` | speed pill | Playback speed: 1× / 2× / 0.5× |
| `M` | speaker | Mute / unmute |
| `C` | — | Cycle accent colour: yellow → red → mint → violet |
| `H` | — | Toggle clean (focus) mode |
| `?` | keyboard icon | Open the shortcut sheet |
| `Esc` | — | Close the shortcut sheet and return focus to its button |
| — | "Auto" | Toggle the auto-scroll tour; after the build, start/stop the glide cruise |
| — | `←` / `→` scroll keys | Take over from autopilot (manual building) |

All controls are real buttons with accessible names, visible focus rings and `aria-pressed` / `aria-expanded` state. On touch screens HUD buttons keep the compact pill look but get a 44 px tall hit area.

### URL parameters

Useful for sharing a specific state, recording a demo or testing:

| Parameter | Effect |
| --- | --- |
| `?play=1` | Start the build automatically shortly after load (also overrides reduced motion) |
| `?auto` | Same as `?play=1` |
| `?accent=red` | Start in a specific accent (`yellow`, `red`, `mint`, `violet`) |
| `?speed=2` | Initial playback speed (0.25 – 4) |
| `?agents=8` | Number of cursor agents (4 – 60; default 18) |
| `?mute` | Start with sound off |

Set `autostart: true` in `src/data/profile.ts` to autostart without a query string.

### Reduced motion & no JavaScript

- With `prefers-reduced-motion: reduce`, the site loads as a **finished static page**: everything is visible, the wordmark is inked and the HUD reads "Built". Nothing moves on its own. Pressing **Space**, clicking play/Auto, or the contact "Replay the build" button still launches the live build on request.
- Without JavaScript, a `<noscript>` style block reveals the full page, shows the header, and hides the boot overlay, HUD and tool layer.

### Six selected cards

`src/data/projects.ts` selects six of the ten demos by id:

| Card | Category |
| --- | --- |
| Seal-pot Monitoring System | Industrial IoT |
| CNC Machine Monitoring & OEE | Industrial IoT |
| Multi-Knowledge-Base RAG Application | GenAI & Agentic |
| Agentic AI & Multi-Agent Orchestration | GenAI & Agentic |
| Marketing Mix Modelling & ROI Platform | Analytics |
| STEM Robotics & Computational Thinking Lab | STEM & Robotics |

Each card keeps the demo's real title, summary, status and technology tags. `art` chooses the animated SVG thumbnail. The demos have no public per-demo URLs, so no card links are fabricated.

---

## V2 — the advisory brief (`/v2/advisor`)

A deliberately different, editorial treatment: warm ivory paper, a serif display face, rust `#a23b14` accents and oversized Big Shoulders numerals. It is a normal static page — no build layer, no HUD.

- **Header** with wordmark, desktop section nav, scroll-spy (`aria-current="location"`), a V2 interactive-build link (shown when the full nav fits), a **Switch to V1 · 3D lamp** link and a mobile menu that lists both version links, closes on `Escape` and restores focus. The bar sits at the top of the document and scrolls away with the page.
- **Hero cover** — the positioning statement, role, current organisation, focus chips, a profile ledger with four verified credentials, and buttons to explore the demonstration studio, open `/v2` or switch to `/`.
- **01 Profile** — biography, qualifications and the three documented experience threads.
- **02 Vision** — the three-pillar professional vision from the source site.
- **03 Advisory** — capabilities, the advisory approach quote and the real milestones (`20+ yrs`, `2026`, `Now`).
- **04 Studio** — all **ten** demos with a client-side category filter, live result count and a native `<details>` data-flow disclosure per demo. Works without JavaScript.
- **05 Research** — dark band with the Google Scholar research profile link, applied AI research and STEM education streams, Research Interests and STEM outreach lists.
- **06 Media** — four YouTube channel cards (MKR Matrix, Cygnimax NextGen, Biranarasinghpur + Sangeetayana, Narayana Mohapatra) with avatars and all 22 self-hosted video/Short thumbnails, titles and duration/Short badges.
- **07 Stack** — the full four-group technology matrix.
- **08 Connect** — the verified `mkrath.com` link plus the honest note that direct email and social profiles are not published, with buttons to `/v2` and `/`.
- **Footer** — section links, version links (`V2 · Interactive build`, `V2 · Advisory brief`, `Switch to V1 · 3D lamp`) and back-to-top.

Metadata is per-route: `/` (V1) has its own title, canonical `/` and metadata in the `(v1)` root layout; `/v2` has canonical `/v2` and `/og-image.png`; `/v2/advisor` has its own title, canonical `/v2/advisor`, Open Graph image `/og-advisor.png` and Person JSON-LD. The sitemap lists `/`, `/v2` and `/v2/advisor`.

---

## Verified content

Everything factual lives in shared data modules so the versions never drift apart:

| File | Purpose |
| --- | --- |
| `src/data/expertise.ts` | Single source of truth for the advisor content: positioning, bio, credentials, qualifications, vision pillars, experience, capabilities, research streams, research interests, STEM demos, stack groups. |
| `src/data/media.ts` | Shared Google Scholar profile and four YouTube channels (handles, taglines, descriptions, local avatar/thumbnail paths, video and Short URLs, Sangeetayana extra link). |
| `src/data/demos.ts` | All ten demos with their real categories, statuses, summaries, technology tags, use cases and data-flow steps (used by the V2 gallery; the V1 Solutions data in `src/v1/data/projects.ts` mirrors the same facts). |
| `src/data/projects.ts` | Selects the six demos shown as V2 build cards and maps each to its animated thumbnail. |
| `src/v1/data/projects.ts` | The ten V1 Solutions cards and which simulator component each one opens. |

**What is deliberately not present**

- **No email address, phone number or social profiles.** mkrath.com publishes none, so `profile.email` / `profile.social` stay empty and every empty link is skipped automatically. V2's contact block says so explicitly and points to the website; the V1 profile and the advisory brief repeat the note.
- **No research-highlight cards for the two patent-pending computer-vision works.** Those demos and their names are removed from every version; the research highlight is the Google Scholar profile instead. Broad computer-vision capability mentions remain in bios, focus areas and the technology stack.
- **No invented per-demo URLs.** The ten demos run inside the live studio on mkrath.com, so on V2 they are presented as cards and disclosures; on V1 they open in-page demonstration modals.
- **No invented dates.** The timeline uses only what the source states: "20+ yrs", the 7–11 April 2026 training, and "Now" for the current role and studio.
- **No placeholders.** `statsArePlaceholders`, `bio.placeholder`, `techStackIsSample` and the project placeholders are all off; the site presents verified content.
- **Only verified external links** are used, each opened in a new tab with `rel="noopener noreferrer"`: `https://www.mkrath.com/`, the Google Scholar profile, the four YouTube channels, and `https://sangeet-psi.vercel.app/`. External thumbnails/avatars are never hot-linked — they are self-hosted in `public/youtube/`.

If you add real contact details later, fill in `src/data/profile.ts` (and `src/v1/data/` where V1 reads profile content) and the existing components will render the buttons/icons automatically.

---

## Where to edit

| File | What to edit |
| --- | --- |
| `src/data/expertise.ts` | **Start here for copy.** Advisor content shared by all versions. |
| `src/data/media.ts` | Google Scholar profile and the four YouTube channels/thumbnails shared across versions. |
| `src/data/demos.ts` | The ten demos, their categories and data-flow steps. |
| `src/data/profile.ts` | V2 build hero, monogram, availability, photo, contact fields, stats, current-focus entries, bio, quote, finale words, accent, agent count, sound/autostart defaults. |
| `src/data/projects.ts` | Which six demos become V2 build cards and their thumbnail art. |
| `src/data/timeline.ts` | Real milestones (year, title, description). |
| `src/data/technologies.ts` | V2 build tech-stack groups (derived from `expertise.ts`). |
| `src/data/content.ts` | V2 build section headings and notes. |
| `src/lib/site.ts` | Metadata titles/descriptions, nav sections, keywords. |
| `src/v1/data/sections.ts` | V1 cord colours, hues, cord geometry, legend metadata and section order. |
| `src/v1/data/projects.ts` | V1 Solutions cards, categories, search text and simulator mapping. |
| `src/v1/lib/lampEngine.ts` | V1 Three.js scene: lamp rig, drag rotation, beam, insects, cord projection. |
| `src/v1/components/` | V1 React components, panels and the ten demo simulators. |
| `src/v1/lib/telemetry.ts`, `src/v1/hooks/useTelemetrySimulation.ts` | Shared telemetry simulation engine and React bridge. |
| `src/app/(v1)/layout.tsx`, `src/app/(v1)/page.tsx`, `src/app/(v1)/v1.css` | V1 root layout, metadata, composition and styles. |
| `src/app/(v2)/v2/page.tsx` | V2 build metadata and composition. |
| `src/app/(v2)/v2/advisor/page.tsx`, `layout.tsx`, `advisor.css` | V2 advisory brief metadata, composition and styles. |
| `src/app/global-not-found.tsx` | Global 404 page (owns its own HTML document because of multiple root layouts). |
| `next.config.ts` | Redirects (`/advisor` → `/v2/advisor`, `/v1` → `/`) and `experimental.globalNotFound`. |
| `public/og-image.png` | V2 interactive-build social image (1200×630). |
| `public/og-advisor.png` | V2 advisory-brief social image (1200×630). |
| `public/favicon.svg` | Favicon (yellow `MKR` tile). |
| `public/youtube/` | Self-hosted YouTube channel avatars and 16:9 video/Short thumbnails (22 thumbs, 4 avatars). |
| `public/images/` | Optional portrait/project images — see `public/images/README.md`. |
| `lamp_index.html` | Untouched reference for V1. Not imported or served at runtime. |

---

## Project structure

```
src/
  app/
    (v1)/
      layout.tsx            V1 root layout: own <html>/<body>, local fonts, metadata (canonical /)
      page.tsx              V1 composition
      v1.css                V1 styles (Tailwind import + desk-lamp, panels, modal, responsive)
    (v2)/
      layout.tsx            V2 root layout: shared fonts, metadata defaults, viewport, noscript fallback
      v2/
        page.tsx            V2 interactive build composition + metadata
        advisor/
          layout.tsx        advisor shell (ivory canvas)
          page.tsx          advisory brief composition + metadata + Person JSON-LD
          advisor.css       advisory design system
    global-not-found.tsx    global 404 with its own HTML document (multiple root layouts)
    globals.css             V2 shared design system (interactive build + HUD/build states)
    robots.ts, sitemap.ts, manifest.ts
    fonts/                  self-hosted woff2 files
  v1/
    components/
      V1Experience.tsx      state hub: lamp power, section, hue, expand, filters, modal
      V1Header.tsx          wordmark + in-flow "Switch to V2" pill
      LampViewport.tsx      Three.js stage, cord overlay SVG, legend pills, 360° / lights-off controls
      PullCord.tsx          screen-projected hanging cord with spring physics + keyboard support
      StageCard.tsx         panel frame/card with expand control and backdrop
      ProjectDemoModal.tsx  modal, tabs, backdrop, focus restore, simulator registry
      panels/               AboutPanel, AdvisoryPanel, SolutionsPanel, ResearchPanel, SkillsPanel
      demo/                 the ten simulators, ArchitectureDiagram, shared demo UI
    data/
      sections.ts           HUES, SECTION_CONFIG, CORD_META
      projects.ts           ten V1 projects + demoComponent map
    hooks/
      useTelemetrySimulation.ts   React bridge over TelemetrySimulationEngine
    lib/
      lampEngine.ts         Three.js desk-lamp scene, drag rotation, beam, insects, projection
      telemetry.ts          TelemetrySimulationEngine (channels, history, step logic)
      audio.ts              WebAudio switch click
  components/
    Navbar.tsx              V2 build header (scrolls with the page), scroll spy, mobile menu
    Hero.tsx, MegaWord.tsx, HeroPortrait.tsx, CurrentlyBuilding.tsx, Stats.tsx
    About.tsx, Timeline.tsx
    Projects.tsx, ProjectCard.tsx, ProjectArt.tsx (animated SVG thumbnails)
    Media.tsx               On YouTube section: four channel cards + local thumbnails
    TechStack.tsx, Contact.tsx, Footer.tsx
    advisor/
      AdvisorHeader.tsx     advisory brief header (scrolls with the page), scroll spy, mobile menu
      StudioGallery.tsx     filterable ten-demo gallery + data-flow disclosures
    ui/                     ScrollLink, ReplayButton
    icons/                  brand + contact SVG icons
    agent/
      AgentLayer.tsx        engine lifecycle, static/live/replay, HUD + help wiring, boot overlay
      AgentHud.tsx          bottom control bar
      ShortcutHelp.tsx      shortcut sheet dialog
      agentConfig.ts        accents, agent roster, roles, shortcut list
      engine/
        AgentEngine.ts      scan, tour, job queue, wire/type/click jobs, picker, finale
        CursorAgent.ts      cursor visuals, movement curves, idle drift
        swarm.ts            canvas particle word swarm
        clock.ts            virtual clock, tweens, easing
        sfx.ts              WebAudio synth
  data/                     expertise, media, demos, profile, projects, timeline, technologies, content
  hooks/                    useKeyboardShortcuts, useActiveSection
  lib/                      site constants, links/validation, build event bus, smooth scroll, utils
  types/                    shared TypeScript types
public/                     favicon.svg, og-image.png, og-advisor.png, youtube/, images/
lamp_index.html             standalone reference for V1 (untouched)
```

### Notes for contributors

- **Multiple root layouts.** `(v1)` and `(v2)` are route groups with their own root layouts (`<html>`/`<body>`). There is intentionally no `src/app/layout.tsx`. Because of that, `next.config.ts` enables `experimental.globalNotFound` and `src/app/global-not-found.tsx` supplies the 404 document. Keep redirects in `next.config.ts` rather than adding pages that would need a root layout.
- **V1 is a faithful port.** Behaviours of `lamp_index.html` are preserved on purpose (random hue on each pull, eased view reset, cord spring constants, telemetry defaults and thresholds, crane reset scope, etc.). If you change something, compare against `lamp_index.html` first.
- **V1 engine/lifecycle.** `createLampEngine` owns the WebGL renderer and projects the five cord anchors back to screen coordinates via `onProject`; `LampViewport` creates it in an effect after a tick and disposes it on unmount. Cord spring animation and geometry updates are imperative inside `PullCord` so frames do not re-render React.
- **Telemetry demos stay React Compiler–clean.** `useTelemetrySimulation` constructs the engine once in a `useState` initializer, wires its tick handler in an effect, and exposes `stepNow(overrides?, updaterOverride?)` so scenario buttons pass channel overrides instead of mutating `engine.channels` directly. Keep engine mutations behind engine methods.
- **V1 CSS.** `v1.css` is imported only by the `(v1)` layout; Tailwind v4 scans `src/v1/**`, and V1's unlayered component CSS overrides Tailwind utilities where they overlap.
- **V2 content sections stay server components.** Animation is layered on top by adding `data-b="box" | "text" | "mega"` to elements, optionally grouped with `data-block`; add `data-finale` to the block that triggers the particle finale.
- **Don't let React rewrite `className` on `[data-b]` elements.** The engine adds `.on` imperatively. For state-driven styling on a built element (like the active nav link), use an attribute such as `aria-current` and select on it in CSS.
- **Typing spans are grouped.** The engine wraps per-character `.ch` spans in a `.ch-wrap` element so a flex/grid typed element (such as the hero role line) treats the whole run as one layout item. Without the wrapper, each character becomes a flex item while typing and briefly widens the page.
- **Smooth scrolling** goes through `scrollToHash()` / `requestBuildTakeover()` from `src/lib/buildBus.ts`, which yields the autopilot first. CSS `scroll-behavior: smooth` is intentionally not used, so it never fights the engine's rAF scrolling.
- `prefers-reduced-motion` rules for V2 are scoped with `html:not(.force-motion)` so a user-requested replay is still fully animated. Interactive elements and the HUD get `transition-duration: 0.01ms` under reduced motion.
- The advisory brief is a plain static page: filters and the mobile menu are the only client-side behaviour; every demo, filter button and disclosure is server-rendered.
- All three pages were verified from 320 px to 1440 px, including 1366×768 and 1280×720, with no horizontal overflow and no runtime third-party requests.

---

## Accessibility & SEO checklist

- Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, ordered section headings, skip-to-content link on V2.
- All controls are keyboard operable with visible `:focus-visible` outlines. V1 pull cords are focusable and activate with `Enter`/`Space`; the V1 modal closes on `Escape`/backdrop and restores focus. V2 build's shortcut sheet focuses its close button and returns focus on close; V2 build's mobile menu locks page scroll, and both mobile menus close on `Escape` and return focus to their trigger.
- Reduced-motion and no-script fallbacks on V2 routes.
- **V1 (`/`):** metadata in `src/app/(v1)/layout.tsx` — title, description, canonical `/`, Open Graph/Twitter, `metadataBase`, favicon.
- **V2 build (`/v2`):** metadata in `src/app/(v2)/v2/page.tsx` — title, description, canonical `/v2`, Open Graph URL `/v2`, `/og-image.png`, Twitter card.
- **V2 advisory brief (`/v2/advisor`):** metadata in `src/app/(v2)/v2/advisor/page.tsx` — title, description, canonical `/v2/advisor`, Open Graph URL `/v2/advisor`, `/og-advisor.png`, Twitter card, plus `Person` JSON-LD (`worksFor`, `sameAs`, `knowsAbout`).
- `robots.txt` and `sitemap.xml` list `/`, `/v2` and `/v2/advisor`; `manifest.webmanifest` describes the site.
