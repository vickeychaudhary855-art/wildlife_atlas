# Wildlife Atlas

Wildlife Atlas is a search-first animal species discovery app. Public animal searches and profiles use live biodiversity sources. Searches use GBIF's Backbone Taxonomy, with Catalogue of Life Extended Release as a fallback name index whose candidates are validated against GBIF before display. Legacy sample profiles are retained only for repository integrity checks; they are not presented as live scientific results.

## Species discovery

- Search accepted animal species by scientific or common name.
- Browse paginated results and open species detail pages by GBIF taxon key.
- Detail pages show sourced taxonomy, available vernacular names, and GBIF occurrence-record summaries.
- Extinct animal taxa can be searched using the extinct-taxa filter; GBIF's extinct flag depends on its source checklists and is not a complete extinct-species register.
- Numeric occurrence and country summaries are graphed. Graph controls offer bar, line, and area views for decade series, and bar or donut views for country records.
- Occurrence counts describe records, not abundance or population size. Ecology and conservation fields stay absent when a permitted source does not supply them.
- GBIF coverage is broad but incomplete. Search results do not guarantee every described animal species.

The server caches successful source responses for ten minutes and applies a per-process limit of 30 requests per client address per minute. If GBIF is unavailable, Catalogue of Life name candidates are resolved and taxonomically validated through GBIF. If both sources are unavailable, the search returns an unavailable state without inventing records.

## Data sources and licensing

Taxonomy and names are attributed to the [GBIF Backbone Taxonomy](https://www.gbif.org/). GBIF species and occurrence API responses are accessed live. Attribution and applicable dataset licenses should be retained when publishing or reusing occurrence-level data.

Catalogue of Life is queried as a fallback name index and its candidates are validated through GBIF. IUCN Red List assessments are optional. They are fetched only when `IUCN_RED_LIST_API_TOKEN` is configured; do this only when IUCN has authorized the deployment's use and the required attribution is in place. The [IUCN Red List API terms](https://api.iucnredlist.org/) prohibit commercial use of the API. If no authorized assessment can be fetched, the app leaves the category unassigned instead of treating a missing record as Not Evaluated.

## Setup

```bash
npm install
npm run dev
```

## Production deployment

Use Node.js 20.9 or newer and the committed `package-lock.json`. For a self-hosted deployment, run:

```bash
npm ci
npm run lint
npm test
npm run build
npm run start
```

The default production server listens on port 3000. Set `PORT` and `HOSTNAME` as needed for your platform. The site can run without optional API credentials; accounts and shared cache remain unavailable until Supabase is configured. The administrator review tools and scheduled sync are intentionally disabled because this repository does not contain a persistent review workflow or a real synchronization implementation.

For Vercel, import the repository as a Next.js project, keep the detected defaults (`npm run build` and `.next` output), add only the environment variables listed below in the Production environment, then deploy. Use a Preview deployment to check the deployed configuration before promoting it. Configure a firewall or rate limiting rule for `/api/species/*` because the app's built-in request limiter is per server process and does not coordinate across serverless instances. Do not configure a cron job for `/api/sync/cron`; it intentionally returns `501` until synchronization is implemented.

Optional Supabase configuration is used by the existing account/admin data features. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and (for server-side admin actions) `SUPABASE_SERVICE_ROLE_KEY`. Global GBIF and Catalogue of Life search does not require API credentials.

To enable IUCN Red List assessment lookups, add `IUCN_RED_LIST_API_TOKEN=<authorized-token>` to the server's `.env.local` for local development or to the deployment's server-side environment settings. Never use a `NEXT_PUBLIC_` prefix for this token. IUCN lookup is unavailable when the token is missing or the service cannot verify an assessment; the app does not infer a category from a missing response. Confirm that your use is authorized by IUCN, including any commercial-use terms, before configuring the token.

For an existing Supabase database, apply the database cleanup migration in `supabase/migrations/` before deployment. Build with `npm run build`; run the data integrity checks with `npm test`.

## Taxonomy authorities, biological sources, and cache

Profiles show the GBIF Backbone classification and separately retrieved Catalogue of Life Extended Release views. WoRMS is queried for relevant marine taxonomic classes. Alternative names and status remain attached to their authority; the app does not merge disagreements into one classification. Synonyms returned by GBIF remain distinct from accepted subspecies and are not promoted as species. Authority links and retrieval dates are shown on the profile. A missing or unreachable authority is labeled unavailable.

Natural-history text is retrieved from Wikipedia's summary API and Encyclopedia of Life's classic search/pages APIs. EOL text is included only when its own data object provides a source URL and an explicitly reusable attribution license; every included item retains its content-partner credit and license. GBIF description records are labeled as verbatim source text. Unsupported or unlicensed records are omitted. Animal Diversity Web is not scraped: its public material does not document a supported API for this app. EOL's structured organism-attribute API requires a registered key; the current profile uses its classic text API and does not claim to provide a complete structured set of measurements or life-history traits. Missing measurements and fields stay unreported.

Occurrence-map requests fetch at most 300 coordinate records per page (50, 100, 200, or 300 can be selected), accept ISO two-letter country filters and `west,south,east,north` bounding boxes, and show page navigation and clusters. The record total is GBIF's matching occurrence-record count, not an estimate of native range or population size. Each page shows its retrieved-at time and links to GBIF.

The app has a ten-minute source-response cache, a one-hour assembled profile cache, and a one-day taxonomy-authority/EOL metadata cache. Concurrent requests are coalesced within a running server process. Optional Supabase persistence stores JSON payloads in `public.biodiversity_cache`; without the service URL/key or migrated table, requests continue using the in-process cache. Apply `supabase/migrations/20261208000000_biodiversity_shared_cache.sql` to enable it. The table is service-role only. The service-role credential is read only by server code.

To enable operator-driven invalidation, set `BIODIVERSITY_CACHE_INVALIDATION_TOKEN` only on the server and call `POST /api/admin/cache/invalidate` with `Authorization: Bearer <token>` and optional JSON `{ "prefix": "profile:" }`. Omit the prefix to clear all cache entries. Prefixes can be `profile:`, `source:`, `authority:`, or `eol:`. The token is compared in constant time; invalidation returns 403 when it is absent or invalid.
