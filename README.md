# StageLight Theatre

A complete static website for **StageLight Theatre**, an original fictional
performing-arts venue on Bailey Road, Dhaka — three stages (Grand Hall,
Studio Theatre, Rooftop Stage), twelve productions for the January–March 2027
season, and a full front-end booking system.

## Pages

- `index.html` — hero, now showing, membership teaser, audience reviews, newsletter
- `shows.html` — search, genre/hall/month filters, sorting, grid/list toggle
- `show.html?id=…` — synopsis, cast & creative team, performance dates with live
  seats-left, audience reviews + write-a-review, similar productions
- `booking.html` — interactive seat map (stalls, balcony, boxes) with per-section
  pricing and pre-sold seats
- `checkout.html` — validated checkout, bKash / Nagad / card, promo code
  **STAGE10** (10% off), member discounts, booking reference confirmation
- `membership.html` — Friend / Patron / Benefactor tiers, join flow, and a
  "does membership pay off?" savings calculator
- `about.html`, `contact.html`, `faq.html` — story, halls, company, box office,
  validated contact form, accordion FAQ
- `login.html`, `signup.html`, `forgot.html`, `dashboard.html` — accounts with
  salted-hash passwords (never plain text, never sent anywhere), my tickets,
  saved shows, my reviews, profile editing, CSV export of bookings
- `404.html`

Everything persists in `localStorage`: accounts and sessions, saved shows,
bookings (booked seats stay sold on re-visit), reviews, membership, newsletter
sign-ups and messages. A light "matinee" theme complements the default dark
burgundy-and-gold evening look. Fully responsive down to small phones.

## Tech

Plain HTML/CSS/JS, no build step, GitHub Pages compatible. One `app.js`
renders every page into its HTML shell; `style.css` carries the marquee-bulb,
burgundy/maroon + gold design system with an elegant serif display face.

## Images

44 real theatre photographs from Pexels under the Pexels License, downloaded
into `images/` (no hotlinking), resized for web delivery. Every source and
license is recorded in `images/SOURCES.md`.
