# CareerMode — Cardkhata

Personal visiting-card notebook (first CareerMode slice: **Networking**). Photograph a card at an event, confirm the extracted details, add notes, and open LinkedIn.

This is a **new product**, not part of Kharcha. Same stack: Next.js, Supabase, Gemini.

Source lives in [shreyanshgpt-hue/CareerMode](https://github.com/shreyanshgpt-hue/CareerMode).

## What you need to do (your accounts)

This environment cannot create a Supabase project or Vercel site on your account. You do these once:

### 1. GitHub

The app is already in this repository. Clone and work from `CareerMode`; you do not need a separate `cardkhata` repo.

### 2. New Supabase project (do not reuse Kharcha)

Kharcha already uses one project. Cardkhata needs **another**:

1. [supabase.com/dashboard](https://supabase.com/dashboard) → **New project** (free org is fine).
2. Name it `cardkhata`. Set a strong database password; save it.
3. Wait until the project is healthy.
4. **SQL Editor** → paste and run [`supabase/schema.sql`](supabase/schema.sql).
5. **Project Settings → API**: copy **Project URL** and **anon public** key.

You do **not** need the service role key for this MVP.

### 3. Gemini key (OCR)

1. [Google AI Studio](https://aistudio.google.com/apikey) → create an API key (or reuse Kharcha’s key).
2. Enable usage on that key. Gemini Flash vision reads the card photo.

Without this key, the app still works: you photograph the card and type the fields yourself.

### 4. Hosting on Vercel

1. [vercel.com](https://vercel.com) → **Add New → Project** → import `shreyanshgpt-hue/CareerMode`.
2. Framework: Next.js (auto).
3. Environment variables:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `GEMINI_API_KEY` | Google AI Studio key |

4. Deploy. Open the URL on your **phone** at events (camera works in Safari/Chrome).

You do **not** need a LinkedIn developer app. Suggestions open LinkedIn search (or a URL printed on the card).

### 5. Optional later

- Custom domain on Vercel.
- Login (email magic link) if you stop wanting an open personal database. Today RLS allows anyone who has the anon key; keep the GitHub repo and Vercel URL private.
- Google Programmable Search if you want guessed `linkedin.com/in/…` profile links instead of only people-search.

## Local run

```bash
cp .env.example .env.local
# paste keys, or leave blank to store contacts in this browser only
npm install
npm run dev
```

Open http://localhost:3000

## MVP behaviour

- Camera / gallery → compress photo → Gemini extracts name, title, company, phone, email, website, LinkedIn if printed.
- You confirm fields, add event + notes, save.
- Contact page: notes autosave; **Search on LinkedIn** uses name + company; **Open LinkedIn profile** if the card had a URL.
