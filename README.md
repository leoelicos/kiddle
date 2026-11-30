# Kiddle

A timed 4-letter word guessing game for kids. Originally a University of Sydney Coding Boot Camp project (BCS 04 / Word Guess), later called Kiddle.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white) ![React](https://img.shields.io/badge/React-087EA4?style=for-the-badge&logo=react&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

## Play

Live on Vercel: [https://kiddle-five.vercel.app](https://kiddle-five.vercel.app)

The previous GitHub Pages address, [leoelicos.github.io/kiddle](https://leoelicos.github.io/kiddle/), keeps serving the same app.

## Features

- Timed 4-letter word guessing
- Large on-screen keyboard (fits down to 320px, including landscape phones)
- Physical keyboard still works
- Tile pop animations, with reduced-motion support
- Wins and losses persisted in `localStorage`
- Haptic feedback on supported devices (skipped when reduced motion is requested)
- Accessible, WCAG 2.2 AA-tested UI

## How to play

1. Tap **Start**
2. Guess letters before the 10-second timer hits zero
3. Correct letters fill the tiles
4. Fill all four tiles to win

## Develop

```bash
npm install
npm run dev
```

```bash
npm run check      # lint, typecheck, unit tests, production build
npm test           # Vitest unit tests
npm run test:e2e   # Playwright (includes axe WCAG 2.2 AA)
```

Requires Node 22 or newer.

## Original

Started as a University of Sydney Coding Boot Camp project (BCS 04 / Word Guess), later called Kiddle.

## License

MIT — © Leo Wong
