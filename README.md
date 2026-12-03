# KMind Zen for Obsidian

[中文说明](./README_zh_CN.md)

Mind maps that live in your vault and connect to your notes.

![In Obsidian, a note is dragged onto a mind map node, the map embedded in a note updates as the map changes, and the map is annotated with the whiteboard](./assets/hero.en-US.webp)

Link notes from any node with `[[`, embed a whole map or a single branch in a note, turn a note into a map, and sketch on the same canvas with the built-in whiteboard. Every map is a local `.kmindz` file, so your folders, sync, backups, and version control keep working.

**Version:** `0.37.0` · [Changelog](https://kmind.app/en/changelog/obsidian) · [Tutorials](https://kmind.app/en/tutorials/obsidian-plugin-features) · [GitHub releases](https://github.com/suka233/obsidian-kmind-zen/releases)

## Why KMind Zen for Obsidian

- **Maps and notes work together**: nodes link to notes, notes embed maps, and a note becomes a map in one click.
- **Local-first `.kmindz` files**: maps are real files in your vault, not entries in an external cloud workspace.
- **Whiteboard on the same canvas**: handwrite, add sticky notes, shapes, text, and images, and draw arrows that connect to nodes.
- **Map, outline, or both**: edit the same map as a spatial canvas, a continuous outline, or side by side.
- **Made to look good**: official themes with matching light and dark variants, four layouts, and a local theme designer.
- **One format across hosts**: the same map opens in Obsidian, SiYuan, the Web App, and the standalone desktop app.

## See It in Action

### Link notes from any node

Type `[[` while editing a node and pick a note from your vault. Hover the link for Obsidian's page preview, or click it to open the note. You can also drag a note from the file explorer onto a node.

![Typing two opening square brackets in a node to pick a vault note, hovering the link for a page preview, and clicking it to open the note](./assets/note-link.en-US.webp)

### Embed maps in your notes

Right-click the canvas, choose "Copy whole map as note embed", and paste into a note. The embed is Obsidian's own `![[Map.kmindz]]` syntax, it is read-only, and it refreshes whenever the map is saved. Right-click a node instead to embed only that branch, and add `|600x400` to set the size.

![Copying a whole map as a note embed and pasting it into a note, where the map renders inline](./assets/note-embed.en-US.webp)

### Turn a note into a map

Right-click a note in the file explorer and choose "Convert current note to a KMind map". Headings and list items become nodes, body text becomes node notes, and the root node links back to the original note, which is left unchanged.

![Right-clicking a note in the file explorer and converting it to a mind map that opens in a new tab](./assets/note-to-map.en-US.webp)

### Sketch on the same canvas

Open the whiteboard to annotate a map without leaving it: pen and highlighter with pressure support, sticky notes, rectangles, ellipses, diamonds, text boxes, images, and arrows that attach to nodes.

![Handwriting on a mind map, adding a sticky note, and drawing an arrow from the sticky note to a node](./assets/whiteboard.en-US.webp)

### One node, many kinds of content

To-dos, notes, comments, icons, tags, external and internal links, cloze deletions, LaTeX formulas, relationship lines, and summaries of summaries all live on the same map, and each of them is edited in place.

![Close-up of a map as to-dos, notes, comments, icons, tags, links, cloze, a formula, a relationship line, and nested summaries are added](./assets/showcase-content-focus.en-US.webp)

### Edit the same map as a canvas or an outline

Switch between Map, Split, and Outline views from the top bar. In Split view the canvas and the outline sit side by side and stay in sync, and you can drag nodes between them in both directions.

![Switching the same map from Map view to Split view and then to Outline view](./assets/appearance-outline-split.en-US.webp)

![In Split view, dragging a canvas node into the outline and an outline row back onto a canvas node](./assets/appearance-outline-drag.en-US.webp)

### Themes that follow light and dark mode

Every official theme ships with a light and a dark variant, so the map follows Obsidian's appearance without a manual toggle. A local theme designer and `.kmind-theme.json` import/export take it further.

![The same map cycling through the official themes, each in light and dark mode](./assets/showcase-themes.en-US.webp)

### Layouts for different kinds of thinking

Logic chart, two-sided mind map, timeline, and fishbone. Switch the layout of an existing map without rebuilding it.

![The same map switching between logic chart, mind map, timeline, and fishbone layouts](./assets/showcase-layouts.en-US.webp)

Step-by-step tutorials with more clips: [Obsidian plugin tutorials](https://kmind.app/en/tutorials/obsidian-plugin-features) and the full [tutorial index](https://kmind.app/en/tutorials).

## Quick Start

1. **Create a map.** Click the KMind icon in the ribbon, run `KMind: New map` from the command palette, or right-click a folder in the file explorer and choose "New KMind map".
2. **Start typing.** The root node is already selected. Press `Tab` to add a child and `Enter` to add a sibling.
3. **Connect it to your notes.** Type `[[` in a node to link a note, or copy the map as a note embed and paste it where you need it.
4. **Come back any time.** The map is a `.kmindz` file in your vault. Click it in the file explorer to keep editing.

## What Stays Local

- Mind maps remain local `.kmindz` files in your Obsidian vault.
- Autosave writes changes back to the same file.
- Your existing sync and backup setup can cover `.kmindz` files.
- Embeds in notes are read-only views of the saved file. They never write to the map.
- License activation does not upload mind map document contents.
- The plugin reads and writes `.kmindz` maps and related asset or history files inside the current Obsidian vault.

## Features

- Note links from nodes: `[[` completion for vault files, open in Obsidian, page preview on hover, and drag-and-drop from the file explorer.
- Note embeds: `![[Map.kmindz]]` for a whole map, a single branch, or a submap, with optional size, in reading view and live preview.
- Convert a Markdown note to a new map, with headings and lists as nodes.
- Node addresses: copy an `obsidian://` link that opens a map and jumps to a node.
- Whiteboard on the map canvas: pen, highlighter, eraser, sticky notes, shapes, text, images, and arrows.
- Rich-text mind map nodes and notes, with true in-place editing inside the node body.
- Images, TODOs, icons, tags, comments, hyperlinks, format painter, and relationship lines.
- Outline and Split modes, with dragging between the map and the outline in both directions.
- Relationship line routes: straight, orthogonal, rounded orthogonal, and brace.
- Multiple links per node, with custom icons.
- Project-level layouts, themes, edge styles, rainbow edges, and background color settings.
- Smart light and dark theme variants, a local theme designer, and `.kmind-theme.json` import/export.
- Import from XMind (`.xmind`), FreeMind (`.mm`), Markdown, OPML, and plain text; export to `.md`, `.opml`, `.mm`, `.xmind`, SVG, and PNG, plus copy-as-image styles.
- Zen mode, right-click expand and collapse controls, and configurable canvas drag and wheel behavior.
- Keyboard shortcuts scoped to KMind Zen views.

## Installation

Recommended installation:

1. Open Obsidian Settings.
2. Go to Community plugins and search for `KMind Zen`.
3. Install and enable the plugin.

You can also use this repository with BRAT if you want to test a release before it reaches the marketplace update channel.

## Links

- Website: <https://kmind.app>
- Obsidian plugin page: <https://kmind.app/en/obsidian-plugin>
- Changelog: <https://kmind.app/en/changelog/obsidian>
- Tutorials: <https://kmind.app/en/tutorials>
- Quick start guide: <https://kmind.app/en/tutorials/obsidian-local-first-mind-maps>
- `.kmindz` file guide: <https://kmind.app/en/tutorials/obsidian-kmindz-files>

## Privacy, Local Files, and Network Access

- The plugin connects to `https://kmind.app` in this production build for licensing, trial activation, purchase sessions, pricing, and theme sharing.
- License requests may send licensing-related fields such as email address, license key, selected offer, coupon code, device public key, signed proof, lease, and refresh token.
- Theme sharing sends the selected `.kmind-theme.json` package, language, and optional shared content id to KMind services.
- Mind map files remain local `.kmindz` files in the Obsidian vault. The license flow does not upload mind map document contents.
- The plugin stores local license state in Obsidian browser storage, including a device keypair, signed lease, and refresh token.
- No dedicated telemetry or analytics pipeline is bundled.

## Release Metadata

- Source commit: `d8cd846a30ca6b639a738c0695912109c8372e12`
- Plugin version: `0.37.0`
- Minimum Obsidian version: `1.6.0`
