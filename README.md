# Linea Mainnet Peers Watcher Map (Unofficial, Some Peers Observed in 2025)

**Live application:** [https://lineapeerswatchersmap.netlify.app/](https://lineapeerswatchersmap.netlify.app/)

## Overview

This project shows the Linea mainnet peer nodes on a world map. It shows the node locations, the client types, and network statistics.

The app is frontend-only (Vue 3 + Vite). It loads data from enriched JSON snapshots in `ui/public`. It does not need a backend at runtime.

## Features

* **Interactive map:** Shows peer nodes on a world map (Leaflet).
* **Node information:** Client type and location (from IP enrichment).
* **Data layers:** Marker clusters and a heatmap.
* **Network statistics:** Total peers, countries, clients, client distribution, and location distribution.
* **Static data:** Served from `ui/public/*.json`.
* **Theme:** Dark and light basemaps.

## Tech stack

**Frontend (`ui/`):**

* **Framework:** Vue 3 (Composition API with `<script setup>`)
* **Build tool:** Vite
* **Map:** Leaflet.js, `leaflet.markercluster`, `leaflet.heat`
* **Charts:** Chart.js (with `vue-chartjs`)
* **Styles:** CSS and Tailwind v4

**Data preparation (`backend/`):**

* Node.js scripts that enrich raw `admin_peers` snapshots into the JSON that the UI uses.

## Basemap tiles

The tile URLs are in `MAP_CONFIG.tileUrls` in `ui/src/utils/constants.js`.

| Theme | Provider | API key |
|-------|----------|---------|
| Dark (default) | Esri `World_Dark_Gray_Base` | Not necessary |
| Light | OpenStreetMap | Not necessary |

The app used CARTO `dark_all` tiles before. CARTO now requires an API key. Without a key, CARTO sends tiles with an "API KEY REQUIRED" watermark, and the map is not visible.

If you change the provider, also update `MAP_CONFIG.tileAttribution`. The provider terms require the attribution.

## Data flow

1. Get the raw peers from your node with the `admin_peers` RPC (or `admin_nodeInfo` for one node).
2. Run the enrichment script to normalize the data and add location data:
   ```bash
   node backend/process-peers.js <input_raw.json> <output_enriched.json>
   ```
   The script does these steps:
   * Removes private IPs.
   * Removes duplicate enodes.
   * Parses the client name and version.
   * Gets the location of each IP in batches from `ip-api.com`.
   * Writes `ip, client, clientName, clientVersion, enode, country, region, city, lat, lon`.
3. Optional: Merge many enriched files (for example, Besu and Erigon) into one file.
4. Make the file safe to publish. Do not put an enriched file in `ui/public/` directly, because it contains peer IPs and enodes.
   ```bash
   node backend/sanitize-peers.js <input_enriched.json> ui/public/<snapshot>.json
   ```
   The script keeps one entry for each IP. Then it removes the IP and the enode, and keeps only the client name, client version and location fields.
5. Set the snapshot file in `API_ENDPOINTS.staticNodes` in `ui/src/utils/constants.js`. The current file is `peers_erigon_merged.json`.

Vite serves all files in `ui/public/` to the public. Put only sanitized snapshots there.

To load the JSON from a different host, set `VITE_API_BASE_URL`.

## Run locally

### Prerequisites

* Node.js 18 or later
* npm

### Start the UI

```bash
cd ui
```

```bash
npm install
```

```bash
npm run dev
```

Open the URL that Vite shows (usually `http://localhost:5173`).

### Build for production

```bash
npm run build
```

Vite writes the build to `ui/dist`.

## Project structure

```
.
├── backend/
│   ├── process-peers.js   # Enrich raw admin_peers data (main script)
│   ├── sanitize-peers.js  # Remove IPs and enodes before publishing
│   ├── enrich-peers.js    # Alternative enrichment script
│   ├── data/              # Data files
│   ├── controllers/       # Legacy API (not used by the hosted app)
│   ├── routes/            # Legacy API (not used by the hosted app)
│   ├── config/
│   ├── index.js           # Legacy server entry point
│   ├── liveNodesState.js  # Legacy ethstats WebSocket client
│   └── package.json
├── ui/
│   ├── public/            # Sanitized JSON snapshot, client icons, SEO files
│   ├── src/
│   │   ├── components/    # MapView, client and location charts
│   │   ├── composables/   # useMap, useNodes
│   │   ├── utils/         # constants.js, helpers.js
│   │   ├── views/         # Dashboard.vue
│   │   ├── App.vue
│   │   └── main.js
│   ├── index.html
│   └── package.json
└── README.md
```
