# New Year's Eve: The Countdown Experience

A playful, neon New Year's Eve invitation and digital guest-ticket generator built with Next.js, Tailwind CSS, Framer Motion and Netlify Database.

## Event details
- **Date:** Thursday, 31 December 2026
- **Time:** 8:30 PM onwards, till whenever you're up
- **Venue:** 10 Kishan Colony, Opp. High Court
- **Dress theme:** Dress for the wrong occasion
- **WhatsApp host:** +91 79771 32517

## Bookings database

Bookings are stored in this project's Netlify Database (PostgreSQL). There are no keys or connection strings to configure: Netlify supplies the connection to server-side code at runtime.

- The `tickets` table is defined in `netlify/database/migrations/`. Netlify applies new migrations on every deploy. To change the table, add a new migration file rather than editing an existing one.
- `app/api/rsvp/route.ts` receives bookings and runs as a Netlify Function. `lib/tickets.ts` validates and saves them.
- Deploy previews use their own copy of the database, so test bookings made there never reach the real guest list.
- To see the guest list, open the project in Netlify and go to **Database**.

## Run locally

```bash
npm install
netlify dev
netlify db migrations apply   # in a second terminal, first run only
```

## Ticket flow

1. Guest clicks **Get Tickets**.
2. Enters their name and number of people (1–20).
3. The booking is saved to the database.
4. A unique ticket is generated and can be downloaded as an SVG.
5. Guest can optionally send the booking details to the host on WhatsApp.

The generated ticket is a fun guest-list pass, not a paid or independently verifiable admission credential. The `tickets` table is the source of truth for bookings.

## Customisation

Edit `lib/event.ts` to update event details or the WhatsApp number. Edit `app/page.tsx` and `app/globals.css` for content and design.
