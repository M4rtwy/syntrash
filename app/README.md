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

## Flow

Landing page, then sign up or log in (a demo for now: the "account" lives only in this browser), then "What do you want to learn?",
"How much do you know?" (three honest answers, or "Test me" for a five-question placement quiz that sets the level), then the lesson path.
Each course (HTML, CSS, PHP) has one lesson for now. The other lessons already written live in `src/data/lessons.ts`, ready for later.

## Waitlist build and hosting

The public page at syntrash.pages.dev is a different build of this same app: `VITE_WAITLIST=1 npm run build` makes login and sign up collect emails instead
(`public/_worker.js` stores them in a Cloudflare KV namespace called `WAITLIST`). A normal `npm run build` has the demo login.

Deploy (after `npx wrangler login`, or upload the zipped `dist` folder in the Cloudflare dashboard):

    VITE_WAITLIST=1 npm run build
    npx wrangler pages deploy dist --project-name syntrash

Read the saved emails:

    npx wrangler kv key list --binding WAITLIST --remote

## Game rules (`src/state/game.ts`)

Plain functions, no React: streaks (a missed day is covered by a streak freeze, else the streak resets), hearts that come back one per 30 minutes,
XP and gems per lesson, account levels, a combo bonus, the daily goal, streak repair, daily and monthly quests, the weekly league (rivals are bots until real players exist), the shop (streak freeze 200, heart refill 350, double XP 100)
and achievements. Run the checks with `node --experimental-strip-types src/state/game.test.ts`.
Sound effects are synthesised with the Web Audio API (no files) and can be switched off in the settings.
Progress is kept in the browser (`localStorage`) until real accounts exist.

## PHP in the browser

PHP exercises run a real PHP 8.4 in the page, with no server: `php-wasm` (WebAssembly, licensed Apache-2.0 or GPL-2.0, PHP itself under the PHP licence).
The engine (about 13 MB, 3.3 MB compressed) is only downloaded when a PHP exercise is opened. It runs in a Web Worker (`src/php/php.worker.ts`),
and a script that runs longer than 4 seconds is stopped, so an endless loop cannot freeze the page. The tests of a PHP task look at what the script printed and at its code.

Every run starts clean (no variables or functions left over from the last one). Check the worker with `node --experimental-strip-types src/php/php.worker.test.ts`.
