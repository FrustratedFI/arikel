# ARIKAL website
index.html, style.css, script.js. No build step. GSAP and fonts load from CDNs.

Run: `python -m http.server 8000`, open http://localhost:8000
Deploy: upload the folder to Netlify, Cloudflare Pages or GitHub Pages.

Event date, venue and status: edit the event in events.js. Ticket prices for the homepage form are also set in script.js and index.html.

Bookings: with `CONFIG.endpoint` empty, the form prepares an email the visitor must send.
Otherwise set a URL that takes a JSON POST, saves it and replies `{"ok": true}`.
It must allow your site's origin, validate input and recalculate the total.

## Events
Add one object to the `events` array in events.js. Put artwork in assets/events/.
Each event gets a page at event.html?id=its-id. Update `status` by hand.
The homepage booking form is for DEBATEABLE UNCUT only: give other events their own `bookingUrl`.
