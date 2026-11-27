# Danveda Shilajit Shots: GSAP Landing Page

A scroll-story landing page built with React + Vite + GSAP (ScrollTrigger) + Lenis smooth scroll.
The bottle spins and travels from the hero, through every chapter, and down into the footer.

## Run it locally

You need Node.js 18 or newer.

```bash
npm install
npm run dev
```

The page opens at http://localhost:5173.

To make a production build: `npm run build`. The output goes to `dist/`.

## Where to edit

| What | File |
|---|---|
| Price, Buy link, WhatsApp number, copy, ingredients, benefits | `src/data.js` |
| Page sections and all GSAP animations | `src/App.jsx` |
| Bottle (real photo + spinning cylinder label) | `src/components/Bottle.jsx` |
| Colours, fonts, layout, mobile styles | `src/styles.css` |
| Bottle photo, label texture, logo, ingredient images | `public/images/` |

## How the bottle journey works

- Each section has an invisible `data-anchor` box. That box is where the bottle should sit in that section.
  To move the bottle somewhere else, move or resize the anchor box in CSS.
  `data-rot="-12"` sets the bottle's tilt in that section.
- On load, `computePoses()` measures every anchor. One scrubbed GSAP timeline then moves the fixed bottle
  between the anchors, so the bottle always lands exactly on them on desktop and mobile. The timeline rebuilds when the window is resized.
- The bottle is your real product photo. The label is drawn on a `<canvas>` from
  `public/images/label-texture.jpg`, which holds the real front and back labels unwrapped flat. Each frame the
  label is wrapped back onto a cylinder, so the text compresses at the edges like real glass while it turns 360°.
  Scrolling speeds the spin up, and it turns slowly when you stop.
- If the label artwork changes, send the new front and back photos and regenerate `label-texture.jpg`.
- The Ingredients chapter is a sticky scene, 420vh tall. The bottle stays parked in the centre until all
  5 ingredients have appeared.

## Moving it into the store later (React + Express + Postgres)

- This folder can become one route in the store's React app (for example `/shilajit-shots`).
  Copy `src/` over, then install `gsap`, `@gsap/react` and `lenis`.
- Replace `src/data.js` with a fetch from the Express API, for example `GET /api/products/shilajit-shots`,
  which reads the product from Postgres.
- Point the "Buy now" button at the store's cart or checkout endpoint.

## TODO before going live

- Set the real price, buy link and WhatsApp number in `src/data.js`.
- Check the disclaimer wording with your formulator. The composition and dosage are taken from the bottle label.
