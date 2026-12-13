# Travel Buddy (@travel_buddy)

India road trip explorer: **Search → Find → Plan → Happy**.
Live target: https://travel-buddy-explorer.netlify.app

Plain HTML, CSS and JavaScript. No build step, no framework, no API keys.

## Files

| File | What it does |
|---|---|
| `index.html` | Cinematic hero (Western Ghats at sunset), floating pill nav, glass route card, corridor pills, highway slot timeline, analytics board, vault, sticky sync bar, Quick Login modal, full-screen photo lightbox |
| `styles.css` | v2 dark glassmorphism: #080D1A base with ambient glows, blur(24px) glass panels, Inter + Plus Jakarta Sans, mobile-first, reduced-motion support |
| `taskBrain.js` | Orders stops along the route, computes ETAs, sunrise/sunset, best-time-to-leave reasoning (traffic, season, daylight), cost maths, builds the Google Maps and Google Calendar URLs, posts to the Google Drive webhook with an offline retry queue |
| `app.js` | 4 curated corridors (Bengaluru → Puducherry, Bengaluru → Goa, Mumbai → Mahabaleshwar, Delhi → Jaipur), 15+ verified photos per stop with slider, thumbnail strip and lightbox, custom stops, wishlist, saved trips, cost splitter, 30-minute reminder, Quick Login gate |
| `privacy.html` | Privacy notice (DPDP Act 2023) linked from the login consent box |
| `netlify.toml` | Publish settings plus security headers (CSP, HSTS, frame blocking) |
| `404.html`, `robots.txt`, `sitemap.xml`, `favicon.svg` | Site basics |

## Run locally

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Deploy to Netlify

1. Push this folder to a GitHub repo.
2. Netlify → Add new site → Import from Git → pick the repo.
3. Build command: leave empty. Publish directory: `.`
4. Site settings → Change site name → `travel-buddy-explorer`.

## How the flow works

1. Visitors plan without signing in: route, stops, best time to leave, cost, wishlist, reminder.
2. **Redirect to Google Maps**:
   - Signed in (profile in `localStorage`): opens the multi-stop Maps link at once.
   - Not signed in: Quick Login modal (name, +91 mobile, email, consent). On submit the Maps link opens immediately; the profile and trip are saved locally and sent to the Drive webhook in the background.

## Google Drive webhook

`taskBrain.js` posts JSON to the Apps Script URL with `mode: "no-cors"` and `keepalive: true`.
Because `no-cors` responses are opaque, the browser cannot see Apps Script errors.
Only network failures (offline, blocked) are detected; those payloads are queued in
`localStorage` and retried on the next visit or when the device comes back online.

Payload shape:

```json
{
  "eventId": "lt3k9x0abc12",
  "event": "login_and_trip",
  "submittedAt": "2026-12-13T17:30:00.000Z",
  "source": "travel-buddy-web",
  "profile": { "name": "…", "phone": "+91…", "email": "…" },
  "consent": { "given": true, "at": "…", "version": "2026-12-v1", "text": "…" },
  "trip": { "from": "Bengaluru", "to": "Puducherry", "departure": "…", "km": 310,
            "stops": ["…"], "estTotalINR": 4120, "travellers": 2, "mapsUrl": "https://www.google.com/maps/dir/?api=1&…" }
}
```

`event` is `login_and_trip` for a first sign-in from the Maps button, `trip_opened` for later trips by a signed-in traveller, and `login` when someone signs in from the profile button without opening Maps.
Use `eventId` in the Apps Script to ignore duplicates from retries.

## Editing content

- Corridors, stops, costs and photos live in the `CORRIDORS` array in `app.js`.
- Photos are in the `POOLS` object in `app.js` (229 files across 27 place and food sets) and load from Wikimedia Commons `Special:FilePath/<file>?width=330|1280|1920` (Commons redirects these to `thumb.wikimedia.org`, which the CSP allows). Every photo was checked visually on Commons on 13 Dec 2026. Any image that fails to load is swapped for a branded fallback.
- Each gallery shows the stop's own photos first, then fills to 15+ with other places on the same corridor. Captions name the place; food photos are marked "representative photo".
- Badges are factual only (stop length, km from start, typical spend). No ratings or amenity claims are shown because none are verified.
- Fuel price, mileage, toll and food figures are defaults the traveller can edit. They are labelled as estimates.

## Fonts and security headers

Google Fonts (Inter, Plus Jakarta Sans) are allowed in the CSP in `netlify.toml` (`fonts.googleapis.com` for CSS, `fonts.gstatic.com` for font files). No inline scripts or styles are used.

## Before launch

- Add a real privacy contact email to `privacy.html` (DPDP Act expects a reachable contact).
- Photos are CC BY-SA: the footer credits Wikimedia Commons contributors. For a paid campaign, replace them with licensed or own photography.
