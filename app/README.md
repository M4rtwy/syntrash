# Syntrash web app

React, Vite and TypeScript.

```
npm install
npm run dev
```

Open http://localhost:5173.

- `src/pages/Landing.tsx`: the public home page that tells people what Syntrash is
- `src/pages/AuthPage.tsx`: log in and sign up
- `src/pages/Home.tsx`: the lesson path (`/learn`), only for logged in users
- `src/i18n/`: English and Polish texts (`en.ts`, `pl.ts`) and the language switch. The language is detected from the browser and remembered. To add a language, add a dictionary and list it in `i18n.tsx`.
- `src/state/auth.tsx`: demo auth kept in `localStorage`, to be replaced by a real backend
- `src/data/course.ts`: units and lessons
- `src/state/useProgress.ts`: streak, gems, hearts and progress, kept in `localStorage`
- `public/`: fonts, icons, mascot poses and logo (copied from `branding/`)

Routes: `/` landing, `/login`, `/signup`, `/learn` (redirects to `/login` when logged out).

Auth is demo-only for now: there is no server, so nothing is verified. Lessons themselves are not built yet. The design is in `../design`.

## Waitlist and hosting

Until real accounts exist, `/login` and `/signup` show a "not ready yet" page that collects emails.
`public/_worker.js` is a Cloudflare Pages worker (it ends up as `dist/_worker.js`) that stores each email once in the `WAITLIST` KV namespace.
The old demo login still works locally at `/dev-login` (dev server only).

Deploy (after `npx wrangler login`):

    npm run build
    npx wrangler pages deploy dist --project-name syntrash

(or upload the `dist` folder as a zip in the Cloudflare dashboard). The project needs a KV binding named `WAITLIST`.

Read the saved emails:

    npx wrangler kv key list --binding WAITLIST --remote

## Game rules (`src/state/game.ts`)

Plain functions, no React: streaks (a missed day is covered by a streak freeze, else the streak resets), hearts that come back one per 30 minutes,
XP and gems per lesson, daily and monthly quests, the weekly league (rivals are bots until real players exist), the shop (streak freeze 200, heart refill 350, double XP 100)
and achievements. Run the checks with `node --experimental-strip-types src/state/game.test.ts`.
Progress is kept in the browser (`localStorage`) until real accounts exist.
