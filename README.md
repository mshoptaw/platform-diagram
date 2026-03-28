# Platform Architecture Diagram — Template

Reusable SA engagement artifact. Single-file HTML distributable built from source components via `build.sh`. Five narrative tabs: Today → Vision → Journeys → Roadmap → Value.

**Reference engagement:** WestJet (`customers/westjet/2026-03-architecture/architecture/`) — production example of all panels, cards, journeys, and detail content.

---

## Quick Start

```bash
# Option A: scaffold into a customer folder
./new-engagement.sh acme-corp
cd ../../customers/acme-corp/2026-03-architecture/architecture

# Option B: copy manually
cp -r patterns/architecture/platform-diagram customers/<customer>/YYYY-MM-architecture/architecture
cd customers/<customer>/YYYY-MM-architecture/architecture

# Edit content, then build
bash build.sh
# Output: architecture-draft.html — open in browser, share via email/link
```

---

## What to Edit

| File | What changes | How often |
|------|-------------|-----------|
| `src/config/cards.js` | **Primary content file.** Card inventory, phase labels, journey definitions | Every engagement |
| `src/header.html` | Customer logo, title, subtitle, version badge | Every engagement |
| `src/panels/panel-today.html` | Current state — proof points + pain points | Every engagement |
| `src/panels/panel-vision.html` | Flow View nodes (channels, SORs), journey accordions | Every engagement |
| `src/panels/panel-roadmap.html` | Phase timeline, scope bullets, estimate placeholders | Every engagement |
| `src/panels/panel-value.html` | TCV headline, value levers, metrics table, assumptions | Every engagement |
| `src/data.js` | Legacy fallback — use `detail` in cards.js instead | Rarely |

All `TEMPLATE:` comments mark the spots that need customer-specific content.

---

## What NOT to Edit

These are engine files — leave them alone unless changing how the artifact works:

| File | Purpose |
|------|---------|
| `src/styles.css` | All visual design + dark/light mode |
| `src/scripts.js` | Tab switching, phase toggle, side panel, export, journey walk |
| `src/config/render.js` | Card rendering + scope override system |
| `src/panels/panel-journeys.html` | Journey walk tab container (populated from cards.js) |
| `src/vendor/html2canvas.min.js` | PNG export library |
| `build.sh` | Assembles the distributable |
| `serve.py` | Local dev server with auto-rebuild endpoint |

---

## cards.js Reference

### PHASES

```js
const PHASES = {
  0: { label: 'Phase 0',  desc: 'Active Now',  legendText: 'Phase 0 — Active Now' },
  1: { label: 'Phase 1',  desc: 'Next',        legendText: 'Phase 1 — Next'       },
  2: { label: 'Phase 2+', desc: 'Future',      legendText: 'Phase 2+ — Future'    },
};
```

Rename to match stakeholder language (e.g. "Wave 0 / Wave 1 / Wave 2"). Labels cascade to legend, filter buttons, and side panel badges automatically.

### Card Fields

```js
{
  id: 'voice',              // unique ID — matches data-id in HTML, used by journeys
  enabled: true,            // false hides the card; still toggleable in scope panel
  label: 'Voice / IVR',    // card title in the diagram
  type: 'Channel',         // badge text: [Channel], [Application], [Foundation], etc.
  sub: 'CTI — CCaaS',      // subtitle below the label
  phase: 0,                // 0, 1, or 2 — drives border color and phase filter
  persistent: true,        // (optional) always visible, even when filtering by phase
  extraClass: 'wdf-card',  // (optional) additional CSS class
  detail: {                // side panel content — set to null for no panel
    name: 'Voice / IVR',
    phaseLabel: 'Phase 0 — Active Now',  // (optional) override phase badge text
    desc: 'Description shown in side panel.',
    tags: ['Voice', 'CTI'],
    assumed: null,          // or: 'Vendor TBC' — shows amber warning box
  },
}
```

### Row Keys

| Key | Diagram Zone | Model |
|-----|-------------|-------|
| `channels` | Contact Channels | Inventory (enabled toggle) |
| `csm` | Applications — CSM | Inventory |
| `itsm` | Applications — Service Ops (hidden if all disabled) | Inventory |
| `platform` | AI Platform | Inventory |
| `sor` | Systems of Record (outside platform boundary) | Ad-hoc (no enabled toggle) |
| `wdf` | Workflow Data Fabric sidebar | Inventory |
| `genesys` | CCaaS satellite (left of platform) | Single card |

### Journey Fields

```js
const JOURNEYS = {
  support: {                           // key — used by goToJourney('support')
    title: '🎫 "I need help"',        // shown in journey selector
    subtitle: 'Support request flow',  // shown below title
    steps: [
      {
        label: 'Customer contacts',    // step title
        detail: 'Narration text...',   // presenter notes
        cards: ['voice', 'chat'],      // card IDs to highlight in diagram
        human: true,                   // (optional) flags human agent step
      },
    ],
  },
};
```

---

## Features

- **Phase filtering** — toggle All / Phase 0 / Phase 1 / Phase 2+ to show architecture at each stage
- **Journey walk** — step through a customer journey while the diagram highlights active components
- **Side panel** — click any card to see detail: description, tags, assumptions
- **Scope toggles** — ⚙ settings gear lets you enable/disable cards at runtime (persists in browser)
- **PNG export** — ↓ PNG button exports the current view at 1920×1080 (slide-ready)
- **Dark/light mode** — toggle in settings, persists in browser
- **Single-file output** — `architecture-draft.html` has zero dependencies, works offline

---

## Dev Server

```bash
python3 serve.py
# → http://localhost:8765
# Edit src/ files, click ⚙ → Rebuild in the browser, or POST /rebuild
```

---

## Feedback

This is v1 of the framework. When testing, pay attention to:

- **Onboarding friction** — was `cards.js` intuitive to edit? What was confusing?
- **Missing features** — what did you want to do that the artifact doesn't support?
- **Visual issues** — layout problems, card overflow, mobile rendering, export quality
- **Content patterns** — did the TEMPLATE markers cover everything, or did you have to hunt for what to change?

File issues or feedback in the sa-workspace repo or ping Ryan directly.
