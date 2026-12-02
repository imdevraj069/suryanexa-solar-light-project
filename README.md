# Surya Sangam – Solar Street Light Project Dashboard

Dynamic geospatial monitoring dashboard for **Solar High Mast & Street Light Projects** across **Aurangabad (Maharashtra)** and **Prayagraj (Uttar Pradesh)**.

## Architecture
- **Framework**: Next.js 14 (App Router), React 18, Tailwind CSS, Leaflet
- **Live Data Pipeline**: `Google Form → Google Sheets (CSV Export) → /api/surveys → Dashboard`
- **Features**:
  - Project-wise filtering (`All Projects`, `Aurangabad`, `Prayagraj`)
  - Interactive Leaflet Map with Google Streets, Satellite & Terrain layers
  - Geotagged Photo Gallery grouped by Project & Village with Lightbox
  - Searchable & filterable Site Details Table

## Local Setup
```bash
pnpm install
pnpm run dev
```
