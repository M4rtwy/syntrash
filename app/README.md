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
- `src/state/auth.tsx`: demo auth kept in `localStorage`, to be replaced by a real backend
- `src/data/course.ts`: units and lessons
- `src/state/useProgress.ts`: streak, gems, hearts and progress, kept in `localStorage`
- `public/`: fonts, icons, mascot poses and logo (copied from `branding/`)

Routes: `/` landing, `/login`, `/signup`, `/learn` (redirects to `/login` when logged out).

Auth is demo-only for now: there is no server, so nothing is verified. Lessons themselves are not built yet. The design is in `../design`.
