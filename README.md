# CineClub Web

Mobile-first React + TypeScript app for invite-only movie event posting, theater seat booking, and instant PDF ticket generation.

## Features
- **Invite-Only Login First**: Email allowlist verification backed by Supabase (`invited_emails`), with an out-of-the-box demo allowlist when env vars are not set.
- **No Ticket Prices**: Pure seat reservation workflow.
- **2-Column Theater Seat Map**: Left & Right columns separated by a center aisle walkway, 4 rows (`A`–`D`) per column (24 seats). Reserved seats are locked for subsequent users.
- **PDF Ticket Generation**: Automatically generates and downloads a PDF pass (`jsPDF`) upon booking confirmation, with re-download support in **My Tickets**.
- **Post Movie Events**: Search real movie portrait posters from the web and publish screenings to the schedule.

## Supabase Setup (Free Tier)
1. Create a free Supabase project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor.
3. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

## Local Development
```bash
npm install
npm run dev
```
