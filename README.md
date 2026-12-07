# Novaris — The Art of Travel

Luxury travel landing page from the [Google Stitch design](https://stitch.google.com/preview/3923315364760889303?node-id=8a720fbbff6045ef9dcf124a06326ffd), built with **Angular 19** (Java/Spring-friendly `HttpClient`), Tailwind CSS v4, and Lucide icons.

## Getting started

```bash
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200). API calls to `/api/*` are proxied to `http://localhost:8080` (see `proxy.conf.json`).

## Project layout (feature modules)

Each section is its own NgModule next to its component under `src/app/components/`:

| Module | Component |
|--------|-----------|
| `header` | Site nav & CTAs |
| `hero` | Hero, search form, trending tags |
| `categories` | Journey themes grid |
| `destinations` | Destination mosaic |
| `trips` | Curated packages |
| `value-props` | Why Novaris |
| `inspirations` | Editorial cards |
| `testimonials` | Guest quotes |
| `footer` | Site footer |

`HomeModule` bundles all section modules for the landing page. Shared HTTP and API wiring live in `src/app/core/`.

## Java backend

See [docs/java-api.md](docs/java-api.md) for REST paths and Spring CORS notes.

## Stitch images & icons

- **Icons**: Lucide (`@lucide/angular`), aligned with the Stitch screen.
- **Photos**: Export linked assets from your Stitch project into `public/assets/stitch/` (see `public/assets/stitch/README.md` and `src/app/shared/stitch-media.ts`), then set `useLocalStitchAssets: true` in `src/environments/environment.ts`.

## Build

```bash
npm run build
```

## Stack

- Angular 19 (standalone components + feature NgModules)
- Tailwind CSS 4
- `HttpClient` + Spring Boot REST (`/api`)
- Playfair Display + Outfit typography