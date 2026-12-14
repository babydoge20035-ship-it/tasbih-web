# Tasbih (web app)

The tasbih counter as an installable web app: open it in Safari on an iPhone,
Share -> Add to Home Screen, and it opens full screen, works offline, and
remembers exactly where you were.

- `index.html`, `styles.css`, `app.js` - the app
- `manifest.webmanifest` - makes it installable (name, colours, icons, standalone display)
- `sw.js` - service worker: caches the app shell so it opens with no connection
- `icons/` - launcher icons

The count is saved to `localStorage` on every tap, so closing the tab, the
browser or the phone resumes at the same dhikr and the same count.

Nothing here is secret; it is a static site with no accounts, no analytics and
no network calls.
