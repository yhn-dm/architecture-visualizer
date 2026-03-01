# Stack Lens

A Chrome extension (Manifest V3) that **analyzes the current page** and shows its tech stack and component structure: frameworks, scripts, styles, and a visual component tree. Handy for quick audits or understanding how a site is built.

## Install (development)

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `architecture-visualizer` folder

## How to use

1. Open any web page.
2. Click the extension icon and hit **Analyze**.
3. The popup shows the detected frameworks, scripts, stylesheets, and component structure.
4. Export the report as JSON if you need to share or document it.

All analysis runs in your browser; nothing is sent to a server.

## Project structure

- `manifest.json` — Manifest V3, permissions (activeTab, scripting, storage, downloads).
- `service-worker.js` — Message handling, storage, last schema.
- `content/detect-all.js` — Injected script that detects frameworks and builds the component tree.
- `popup/` — Popup UI (analyze button, report display, export).
- `shared/` — Constants and schema builder.
