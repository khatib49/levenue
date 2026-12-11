# Le Venue · online booking

Website and booking system for **Le Venue — Weddings & Events** (Lebanon). Clients check free dates, build their event
with a live price and send a booking request. The team manages everything from `/admin`. English and Arabic (RTL).

## For clients

- **Home** (`/`): spaces, packages, extras, gallery, reviews, FAQ, map and WhatsApp, Instagram, TikTok, Linktree.
- **Book** (`/book`): occasion → space & guests → date & time (live availability calendar with peak days) → package →
  extras → details. The estimate and deposit update as they choose. The request holds the date for a set time and gives a
  reference code. The client can also send the summary to the venue on WhatsApp.
- **My booking** (`/booking/LV-…`): status, countdown, payments, balance and due date, add to calendar (.ics), planning
  checklist, message the team.
- **Visit** (`/visit`): book a tour of the venue at a free visit time.

## For the team (`/admin`)

- **Overview**: new requests and their hold time, upcoming events, money booked, collected and still due, balances due
  within 14 days, visits, events per month and where clients found the venue.
- **Calendar**: every event and visit by day; block whole days or single time slots.
- **Bookings**: search and filter; change status, details or agreed price; record payments (cash, transfer, Whish, OMT…);
  team notes and history; ready-made WhatsApp messages (received, deposit, confirmed, balance reminder, final details, thank
  you); add bookings taken by phone; export to Excel (CSV).
- **Visits**: confirm, mark done and message on WhatsApp.
- **Spaces & packages**: spaces, packages, extras, occasions, time slots, gallery, reviews and FAQ, in both languages,
  with photo uploads.
- **Pricing**: weekday and season factors for venue hire.
- **Settings**: texts and photos of the home page, contacts and social links, deposit %, balance due date, hold time,
  booking window, visit days and times, booking terms, and a switch to pause online booking.

The starting spaces, packages and prices are examples: replace them with the real ones in the admin before launch.

## Run it

```bash
npm install
ADMIN_PASSWORD=choose-one npm run dev   # http://localhost:3000, team at /admin
npm test                                # pricing and availability rules
```

Data is stored in Postgres when `DATABASE_URL` is set, otherwise in `./data` (or `DATA_DIR`).

| Variable | Purpose |
| --- | --- |
| `ADMIN_PASSWORD` | Team password for `/admin` (without it, a random one is printed in the server log) |
| `SESSION_SECRET` | Signs the sign-in cookie; set it so sign-ins survive restarts |
| `DATABASE_URL` | Postgres connection string (recommended in production) |
| `DATA_DIR` | Folder for the file store when there is no database |
| `NEXT_PUBLIC_SITE_URL` | Public address, used for link previews |

## Deploy

`render.yaml` creates the web service and a Postgres database on Render: New → Blueprint → this repository, then type
the `ADMIN_PASSWORD`. Any Node 20+ host with Postgres works the same way (`npm run build`, `npm start`).
