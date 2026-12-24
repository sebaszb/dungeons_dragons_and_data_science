# dungeons_dragons_and_data_science

A multiplayer D&D skeleton. Players log in, share one sample room, take turns, and the server rolls the dice.

The game can be played at https://dungeons-dragons-and-data-science.vercel.app

This version does **not** call Grok. After each turn the server saves a generic message such as `Action taken: Search the slop code and spaghetti code. Success.`

## Local setup

1. Create a free project at [https://supabase.com](https://supabase.com).
2. In the SQL editor, run [`supabase/schema.sql`](supabase/schema.sql). That file also grants table access to `service_role` and `authenticated`, which new Supabase projects require.
3. In Authentication settings, turn off email confirmation so a small party can sign up quickly.
4. Copy [`.env.example`](.env.example) to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the anon or publishable key)
   - `SUPABASE_SERVICE_ROLE_KEY` (server only, never expose this in the browser)
5. Install and run:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

This machine currently uses Node 18, so the Supabase packages are pinned to versions that still support Node 18. Node 20 or newer is recommended when you can upgrade.

## Play loop

1. Sign up or log in.
2. Choose a name and portrait, then create an adventure or join with an invite code.
3. The party reads the opening tale, then enters the Main Lobby.
4. On your turn, pick `Search the slop code and spaghetti code`, `Follow the Co-Pilot's trail`, or `Try to spot the watcher`. Optional flavor text is saved with the action.
5. The server rolls a d20. Success is roll greater than or equal to the action difficulty.
6. Every player sees the roll and the generic message. Then the next player takes a turn.
7. Refreshing the page reloads the latest adventure state.

Up to 4 players can join. One player can test the loop alone.

## Vercel

Keep the existing Vercel project. Add the same three Supabase environment variables there. Do not put `SUPABASE_SERVICE_ROLE_KEY` in any `NEXT_PUBLIC_` variable.

Grok narration is left for later. When you add it, create a key at [https://console.x.ai](https://console.x.ai) and store `XAI_API_KEY` as a server-only Vercel environment variable.

## Project File Structure

```text
/
├─ app/
│  ├─ page.tsx
│  ├─ login/page.tsx
│  ├─ game/page.tsx
│  ├─ adventure/[id]/page.tsx
│  └─ api/adventures/
├─ data/room1.ts
├─ data/story.ts
├─ public/rooms/main-lobby.png
├─ engine/
│  ├─ dice.ts
│  └─ advanceTurn.ts
├─ lib/
│  ├─ narrator.ts
│  └─ supabase/
├─ supabase/schema.sql
├─ package.json
└─ tsconfig.json
```
