---
title: 'Custom mute control for project detail video'
type: 'bugfix'
created: '2026-12-04'
status: 'done'
route: 'one-shot'
---

# Custom mute control for project detail video

## Intent

**Problem:** On the project detail page the framerate.tv video could not be muted: the poster image, faded to `opacity-0` but left on top of the iframe, swallowed every tap, so the embed's native controls were unreachable.

**Approach:** Hide the embed's native controls (`controls=0`), make the iframe non-interactive, and add a site-styled mute toggle (bottom centre) that drives the player through its player.js `postMessage` API. If the handshake fails, fall back to the native controls. The video now loops (`loop=1`).

## Suggested Review Order

**Player control channel**

- Embed URL: autoplay, loop, native controls hidden; iframe inert to pointer and keyboard.
  [`ProjectVideoPlayer.astro:28`](../../src/components/ProjectVideoPlayer.astro#L28)

- player.js protocol constants; commands pinned to the framerate.tv origin.
  [`ProjectVideoPlayer.astro:67`](../../src/components/ProjectVideoPlayer.astro#L67)

- Fallback: no handshake within 5s of load restores native controls.
  [`ProjectVideoPlayer.astro:76`](../../src/components/ProjectVideoPlayer.astro#L76)

**Mute toggle**

- Button only appears after the player confirms its muted state.
  [`ProjectVideoPlayer.astro:111`](../../src/components/ProjectVideoPlayer.astro#L111)

- Click toggles, then re-reads `getMuted` so UI tracks the real player state.
  [`ProjectVideoPlayer.astro:141`](../../src/components/ProjectVideoPlayer.astro#L141)

- Listeners torn down on `astro:before-swap` to avoid leaks across view transitions.
  [`ProjectVideoPlayer.astro:125`](../../src/components/ProjectVideoPlayer.astro#L125)

**Markup & styling**

- Bottom-centred toggle; `aria-pressed` with a fixed label; visible focus ring over video.
  [`ProjectVideoPlayer.astro:38`](../../src/components/ProjectVideoPlayer.astro#L38)
