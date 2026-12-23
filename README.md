# Schedule Embed Builder

Offline-first static web app for building event schedules and exporting them as a
self-contained HTML/CSS/JS snippet you can paste into any website.

## Quick start

```sh
npm install
npm run dev        # editor at http://localhost:5173
npm run build      # static site in apps/editor/dist (host anywhere, any sub-path)
npm test           # core + embed unit tests
npm run typecheck
```

## Monorepo (Turborepo + npm workspaces)

| Package | What it does |
| --- | --- |
| `packages/core` | Schedule model and types, time math (after-midnight events), grid layout and overlap warnings, theme presets, JSON import/export with validation, the sample schedule |
| `packages/embed` | Renders a schedule into the embed: static HTML (grid and list views), CSS scoped to one `#es-…` id, and a tiny ES5 script for tabs, filters and search |
| `packages/storage` | IndexedDB library of saved schedules |
| `apps/editor` | Vite + React editor: event panel (left), live preview (centre), style panel (right), hotkeys, service worker for offline use |

Internal packages ship TypeScript source (no build step); the editor's Vite build bundles them.

## Using it

- **Left panel**: schedule heading and footer, days (subtitle, notes, which rooms to show, the time the day starts at), rooms, and events.
  An event with no rooms ticked spans every room. Ticking several rooms makes one wide block.
  Turn on **Reminder** for notes and notices: a reminder is never flagged as an overlap, has no details popup, and isn't listed under "At the same time".
  An event's **Image link** shows a picture in its details popup. It must be an `https://` or `http://` link to an image hosted online; files can't be uploaded.
- **Right panel**: theme presets, categories (emoji, colour, text colour), every colour, fonts, layout, and which embed controls to show.
  Switching theme also recolours the categories, except those whose colour you picked yourself. Turn on **Theme colour** on a category to make it follow the theme again.
  Editing a theme's colours, fonts, corners, spacing or category colours turns it into a **Custom** theme, listed above the others. You can try other themes and come back to it. There is one per schedule: editing another theme replaces it.
- **Preview**: click any event to edit it. Use Desktop, Tablet or Phone width, and set a page colour to mimic your site.
- **Embed code** (Ctrl/⌘+E): copy it, then in Squarespace, or similar, go to Add block → Code (HTML) and paste. Paste it again after changes.
- **Print** (Ctrl/⌘+P): pick a paper size, from Letter to A0 or a 36 × 48 in poster, and portrait or landscape. Your choice is remembered. Print the whole schedule on one sheet or one sheet per day, scaled to fill the page. Choose **Save as PDF** in the print dialog to get a PDF.
- **Library** (Ctrl/⌘+O): every schedule saves to this browser automatically. Export or import JSON, and back up everything in one file.
- Press **?** for every shortcut. `[` / `]` collapse the panels, and `\` collapses both.

The embed is plain HTML at its core, so the schedule still shows if a site strips scripts. Only the tabs, filters and search need JavaScript.
