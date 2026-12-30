# Meditation Constellation

A minimalist shared meditation timer, built with React, TypeScript, Vite, and Cloudflare Workers.

The first milestone is a visual and interaction prototype. It uses the supplied 1280×720 cosmic/Buddha reference image, a faint outline treatment, source-derived participant positions, scroll-wheel duration selection, a countdown, and explicit Start/Finish controls.

Real multi-user synchronization is the next milestone: Cloudflare Durable Objects and WebSockets will provide authoritative live presence, shared participant counts, and disconnection cleanup.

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

After connecting Wrangler to your Cloudflare account:

```bash
npm run deploy
```

Static assets are served by Cloudflare Workers Static Assets; API requests are routed through `src/worker.ts`.