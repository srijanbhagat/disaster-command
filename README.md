# Sahyog — Disaster Response Command Intelligence Platform

A calm, premium command intelligence platform for disaster management
authorities — built with Next.js 15, React, TypeScript, Tailwind CSS,
Framer Motion, React Three Fiber, Leaflet, and Recharts.

## Design direction

**"Calm during crisis."** The interface borrows from Apple, Linear, Arc
Browser, and Stripe Dashboard: large whitespace, glassmorphism surfaces,
restrained motion, and a color system built around a calm slate/blue
base with sparing use of red for genuinely critical states.

- **Background**: `#F8FAFC` (light) / `#0B1220` (dark)
- **Text**: `#0F172A` primary, `#64748B` secondary
- **Accent**: `#2563EB`
- **Status**: critical `#EF4444`, warning `#F59E0B`, success `#10B981`
- **Type**: Inter (UI), Geist Mono (data/timestamps)

All tokens live in `tailwind.config.ts` and `src/styles/globals.css`.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the landing page,
or go directly to `/dashboard` for the command center.

> Note: `next/font` fetches Inter and Geist Mono from Google Fonts at
> build time. If you're building in a network-restricted sandbox, swap
> `src/app/layout.tsx` to system fonts temporarily — see git history for
> the fallback used during scaffold verification.

### A note on the 3D Earth (`earth-3d.tsx`)

The landing hero's globe is implemented with **plain Three.js and a
manual `requestAnimationFrame` loop**, not `@react-three/fiber`. This
was a deliberate fix: `@react-three/fiber@8.x` depends on
`react-reconciler@^0.27.0`, and despite that package's peer-dependency
range claiming React 18 support, its bundled internals expect React
19's `ReactSharedInternals` shape. Under Next.js 15's App Router client
bundling this throws `Cannot read properties of undefined (reading
'ReactCurrentOwner')` at `<Canvas>` mount time — before any component
code runs — and isn't fixable via version pinning or npm `overrides`
(every `react-reconciler` release in the 0.27–0.29 range exhibits the
same break against React 18.3.1 in this bundling context). Since the
globe is decorative and non-interactive, driving Three.js directly
sidesteps the dependency entirely and is also lighter weight.
`@react-three/fiber` and `@react-three/drei` have been removed from
`package.json` accordingly. If the planned Digital Twin 3D view needs
R3F-style declarative scene composition, evaluate `@react-three/fiber`
v9 (built for React 19) or budget time to upgrade the app to React 19
first — don't reintroduce the v8 line against React 18.

## Project structure

```
src/
├── app/
│   ├── page.tsx                 # Landing page (3D Earth hero)
│   ├── layout.tsx               # Root layout, font loading
│   └── dashboard/
│       ├── layout.tsx           # Sidebar + content shell
│       └── page.tsx             # Command center overview
├── components/
│   ├── ui/                      # Design system primitives
│   │   ├── glass-panel.tsx       # Core frosted-glass surface
│   │   ├── status-badge.tsx      # Severity pills
│   │   ├── button.tsx            # CVA-based button variants
│   │   ├── animated-counter.tsx  # Spring-based number counter
│   │   └── metric-card.tsx       # KPI tile
│   ├── layout/
│   │   ├── sidebar.tsx           # Persistent nav
│   │   └── topbar.tsx            # Page header / search / alerts
│   ├── landing/
│   │   ├── earth-3d.tsx          # R3F rotating globe + hotspots
│   │   ├── hero.tsx              # Hero section + floating cards
│   │   ├── platform-overview.tsx # Feature grid
│   │   └── landing-footer.tsx
│   ├── dashboard/
│   │   ├── incident-feed.tsx     # Live incident monitoring
│   │   └── response-timeline.tsx # Alert → Recovery progression
│   ├── map/
│   │   ├── command-map.tsx       # Leaflet GIS map: zones, markers, routes
│   │   ├── marker-icons.tsx      # Styled divIcon factory (no image assets)
│   │   ├── map-layer-control.tsx # Floating layer-visibility toggles
│   │   ├── sector-selector.tsx   # Active-incident list, flies map to selection
│   │   └── map-workspace.tsx     # Composes map + floating glass overlays
│   ├── charts/
│   │   ├── forecast-trend-chart.tsx     # Flood risk area chart
│   │   └── resource-allocation-chart.tsx # Deployed vs available
│   └── assistant/
│       └── ai-assistant-panel.tsx # AI command assistant
├── lib/
│   ├── mock-data.ts              # Simulated live data feeds
│   └── utils.ts                  # cn(), formatters
└── types/
    └── index.ts                  # Shared domain types
```

## Implemented — complete platform

- [x] Design tokens, global glass utilities, Tailwind config
- [x] Landing page — 3D rotating Earth (raw Three.js), disaster hotspots, connection arcs, floating glass metric cards, platform feature grid
- [x] Command center shell — sidebar navigation (10 sections), topbar, ambient mesh background
- [x] **Overview** (`/dashboard`) — KPI grid, live incident feed, AI assistant panel, flood risk forecast chart, resource allocation chart, animated response timeline
- [x] **Live command map** (`/dashboard/map`) — CARTO Positron basemap, pulsing emergency zone circles, custom styled markers (incidents/shelters/hospitals/rescue teams), animated dashed evacuation routes, floating layer-toggle panel, sector selector with fly-to transitions
- [x] **Incident monitoring** (`/dashboard/incidents`) — filterable incident list, slide-in detail panel with full metadata
- [x] **Resource allocation** (`/dashboard/resources`) — per-category progress bars, radial utilization ring, deployed vs. available bar chart
- [x] **Forecasting** (`/dashboard/forecast`) — 24h flood risk area chart with critical reference line, rainfall line chart, district-level risk index table
- [x] **Shelter management** (`/dashboard/shelters`) — occupancy rings per camp, resource tags, capacity progress bars, near-capacity alerts
- [x] **Hospital capacity** (`/dashboard/hospitals`) — bed occupancy rings, ICU availability, trauma readiness status, system occupancy overview, hospital comparison bar chart
- [x] **Rescue teams** (`/dashboard/rescue-teams`) — live status board with pulsing deployed indicators, personnel counts, incident assignment cards
- [x] **Digital twin** (`/dashboard/digital-twin`) — interactive 3D terrain with animated flood water simulation (raw Three.js), 8-step playable timeline, layer toggles for resources/population, event log
- [x] **AI command assistant** (`/dashboard/assistant`) — live insight feed, full conversation UI with typing indicator, suggested prompts, simulated contextual responses
- [x] Mock data layer — realistic Bihar monsoon flood scenario
