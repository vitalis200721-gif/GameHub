# GameHub (Next.js + Supabase + IGDB)

Šitas repo yra starteris tavo idėjai: **naujausi/populiariausi žaidimai** (iš IGDB) + **prisijungimas, profilis, review/rating CRUD, pranešimai** (Supabase).

## 1) Kokius linkus reikia turėti (konkrečiai)

### IGDB / Twitch
- **Twitch “Register Your App” instrukcija**: https://dev.twitch.tv/docs/authentication/register-app
- **Twitch OAuth token (client credentials / app token) dokumentacija**: https://dev.twitch.tv/docs/authentication/getting-tokens-oauth/
- **IGDB API docs (auth + endpointai)**: https://api-docs.igdb.com/

Svarbu: IGDB API kvietimai turi eiti per serverį (Next.js route), kad **Client Secret** nebūtų naršyklėje.

### Supabase
- **Supabase Next.js quickstart**: https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
- **Supabase SSR client (cookies) – @supabase/ssr**: https://supabase.com/docs/guides/auth/server-side/creating-a-client

### Vercel
- **Environment variables Vercel**: https://vercel.com/docs/environment-variables

## 2) Kaip gauti IGDB/Twitch API raktus (step-by-step)

1. Prisijunk prie Twitch Developer Console Apps:
   - https://dev.twitch.tv/console/apps
2. Spausk **Register Your Application**.
3. Užpildyk:
   - Name: pvz. `GameHub`
   - OAuth Redirect URLs: gali būti bet kas MVP'ui (pvz. `http://localhost:3000`) – mes naudosim **client credentials**, todėl redirect praktiškai nereikalingas, bet forma prašo.
   - Category: bet kuri
4. Atidaryk sukurtą app ir pasiimk:
   - **Client ID**
   - Susigeneruok **Client Secret** (Manage -> New Secret)
5. Mūsų projekte įrašyk į `.env.local`:
   - `TWITCH_CLIENT_ID=...`
   - `TWITCH_CLIENT_SECRET=...`

## 3) Supabase setup (DB + Auth)

1. Sukurk Supabase projektą: https://supabase.com/
2. Project Settings -> API:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. SQL Editor'e paleisk `supabase/schema.sql` (šiame repo).
4. Authentication -> Providers: palik Email (MVP).
5. (Pasirinktinai) Storage: sukurk bucket `avatars` (public arba su policy).

## 4) Paleidimas lokaliai

```bash
npm install
cp .env.example .env.local
# suvesk realias reikšmes į .env.local
npm run dev
```

Atidaryk http://localhost:3000

## 5) Deploy į Vercel

1. Push į GitHub.
2. Import į Vercel.
3. Project Settings -> Environment Variables sudėk:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
   - TWITCH_CLIENT_ID
   - TWITCH_CLIENT_SECRET
4. Deploy.

## Kas šiame starteryje jau yra

- ✅ Next.js App Router (TypeScript)
- ✅ Supabase Auth (login/register) + profile table skeleton
- ✅ IGDB server wrapper: `/api/games` ir `/api/games/[id]`
- ✅ Review CRUD endpointai (Supabase) – minimalus MVP
- ✅ Paprasti UI puslapiai (be UI bibliotekų, kad būtų švaru startui)

> Kai turėsi raktus ir Supabase paruoštą – galėsim greitai uždėti gražesnį UI (shadcn/ui), filtrus, pagination, notification triggers ir t.t.
