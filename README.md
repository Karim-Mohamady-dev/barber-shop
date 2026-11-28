# The Gentleman's Cut — Barbershop

A dark, masculine barbershop website: "THIS WEBSITE GIVES HAIRCUTS". Animated CSS barber poles (red / white / navy), cream text on near-black, services with prices, three barbers, and a working end-to-end demo booking flow.

## What it does

- **Services** — Classic Cut $25 / 45 min, Skin Fade $30 / 45 min, Beard Trim $18 / 30 min, Hot Towel Shave $35 / 45 min, Cut + Beard $45 / 60 min, Kids Cut $20 / 30 min. Clicking a service highlights it and feeds the booking flow.
- **Barbers** — Marcus "The Blade" (fades, 4.9, 10 yrs), Tony (classic cuts, 4.8, 15 yrs), Sam (beard sculpting, 4.9, 8 yrs), each selectable.
- **Booking** — pick service → barber → date (next 14 days, generated) → time slot (09:00–19:00, some pre-marked booked) → name + phone (validated) → confirmation with a demo reference like `BRB-4F2K`. Bookings save to `localStorage` and appear under "My bookings", where each can be cancelled.
- **Gallery** — six CSS/SVG style tiles (no photos); tap a tile to highlight it.
- **Hours, location & contact footer**, sticky header with nav and a "Book now" button.
- **Bilingual EN/AR** with a language toggle persisted in `localStorage` (`barber-shop-lang`); Arabic sets `dir="rtl"`.
- All visuals are CSS/SVG only — no external photos. Demo prices and bookings are clearly labelled "Demo".

## Source note (honest)

This is a **cover-frame-only build**. The source was a Facebook reel cover frame titled "THIS WEBSITE GIVES HAIRCUTS" showing a barbershop/salon site with a man's face and a barber pole. Facebook's login wall blocked watching the reel itself, so no frame-by-frame copy was possible. This site is an original, faithful interpretation of that type of barbershop site — all code, copy, and design were written from scratch. It is not a copy of any paid template or source code.

## Stack

React 19 + TypeScript + Vite + Tailwind CSS v4, `@phosphor-icons/react` for icons.

## How to run

```bash
npm install   # or use the shared node_modules symlink already in the project
npm run dev   # dev server
npm run build # production build -> dist/
npm run preview
```
