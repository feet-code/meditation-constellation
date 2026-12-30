# Meditation Constellation

A minimalist shared meditation timer, built with React, TypeScript, Vite, and Cloudflare Workers.

## Current milestone

The first milestone is a visual and interaction prototype:

- The supplied 1280×720 nebula/Buddha image is used as the exact background source.
- A soft dark veil makes the Buddha outline nearly imperceptible when no one is meditating.
- A participant star appears at a unique source-derived constellation position when the local user presses **Start**.
- Lines are drawn only when both endpoint positions are occupied by active participant stars.
- The duration is selected with three scroll wheels (hours, minutes, seconds).
- The countdown reaching zero does not remove the star. The participant remains until pressing **Finish**.
- A hidden page is cleaned up after five minutes. The real-time server will also remove disconnected sessions in the next milestone.

Real multi-user synchronization is not connected in this visual milestone yet. The initial local preview counts only the current browser user; the next milestone will add Cloudflare Durable Objects and WebSockets for actual shared presence.

## Local development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deploy

After connecting Wrangler to a Cloudflare account:

```bash
npm run deploy
```

Static files are served from Cloudflare Workers Static Assets. API requests are routed through `src/worker.ts`.
