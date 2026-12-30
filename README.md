# Meditation Constellation

A minimalist meditation timer with a source-derived Buddha constellation. Built with React, TypeScript, Vite, and Cloudflare Workers.

## Visual prototype

This first milestone is deliberately a local visual prototype:
- The background is the supplied 1280×720 cosmic/Buddha reference image.
- The Buddha silhouette is kept extremely faint in the empty state.
- The constellation's possible star positions and connecting paths are extracted from the reference image in the browser.
- Only active meditation sessions illuminate golden stars. A connecting line appears only when both of its endpoints are occupied.
- Duration is selected with three scroll wheels (hours, minutes, seconds).
- The buttons are `start` and `finish`.
- The countdown reaching zero does not remove a participant's star. The star remains until the user presses `finish`.
- A page that remains hidden or unfocused for five minutes is cleaned up in this local prototype.

**This milestone is not yet multi-user.** The count currently reflects this browser session only. It does not claim to show a global live participant count. Real shared presence, server-side disconnect cleanup, and cross-user synchronization are the next milestone, planned with Cloudflare Durable Objects and WebSockets.

## Reference image

The app expects the original reference image at:

`public/cosmic-source.webp`

The companion source ZIP includes the exact uploaded image. If cloning this repository directly, copy the supplied image to that path before running the app.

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

The current Worker exposes `/api/health` and serves the Vite build as static assets. The real-time Durable Object API is not yet implemented.
