# BLOCCO — New Year's Eve: The Countdown Experience

A playful, neon New Year's Eve invitation and digital guest-ticket generator built with Next.js, Tailwind CSS, Framer Motion and Supabase.

## Event details
- **Date:** Thursday, 31 December 2026
- **Time:** 8:30 PM onwards, till whenever you're up
- **Venue:** 10 Kishan Colony, opposite High Court
- **Dress theme:** Dress for the wrong occasion
- **WhatsApp host:** +91 79771 32517

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Connect Supabase (required for collecting guest details)

1. Create a Supabase project.
2. Open the SQL Editor and run `supabase-schema.sql`.
3. In Project Settings → API, copy the Project URL and `service_role` key.
4. Add them to `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
```

5. Add the same environment variables in Vercel → Project → Settings → Environment Variables, then redeploy.

The server stores each booking in `public.tickets` with the guest name, party size, unique ticket code and timestamp. The service-role key is used only by the server and must never be prefixed with `NEXT_PUBLIC_`.

## Ticket flow

1. Guest clicks **Get Tickets**.
2. Enters their name and number of people (1–20).
3. The booking is saved to Supabase.
4. A unique BLOCCO ticket is generated and can be downloaded as an SVG.
5. Guest can optionally send the booking details to the host on WhatsApp.

The generated ticket is a fun guest-list pass, not a paid or independently verifiable admission credential. The host's Supabase `tickets` table is the source of truth for bookings.

## Customisation

Edit `lib/event.ts` to update event details or the WhatsApp number. Edit `app/page.tsx` and `app/globals.css` for content and design.
