// framerate.tv embeds speak the player.js postMessage protocol
const PLAYER_CONTEXT = "player.js";
const PLAYER_ORIGIN = "https://framerate.tv";
const HANDSHAKE_TIMEOUT_MS = 5000;

function sendPlayerCommand(iframe: HTMLIFrameElement, method: string) {
  iframe.contentWindow?.postMessage(JSON.stringify({ context: PLAYER_CONTEXT, version: "1.0", method }), PLAYER_ORIGIN);
}

// Without a working postMessage channel our button can't control audio,
// so hand the embed's own controls back to the user.
function restoreNativeControls(iframe: HTMLIFrameElement) {
  iframe.classList.remove("pointer-events-none");
  iframe.removeAttribute("tabindex");
  iframe.src = iframe.src.replace("&controls=0", "");
}

function parsePlayerMessage(data: unknown): { event?: unknown; value?: unknown } | null {
  let parsed = data;
  if (typeof parsed === "string") {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      return null;
    }
  }
  if (typeof parsed !== "object" || parsed === null) return null;
  if ((parsed as { context?: unknown }).context !== PLAYER_CONTEXT) return null;
  return parsed as { event?: unknown; value?: unknown };
}

/**
 * Wires a mute toggle to a framerate.tv iframe. The button stays hidden until
 * the player reports its muted state; if it never does, native controls return.
 */
export function initMuteButton(iframe: HTMLIFrameElement, button: HTMLButtonElement): void {
  const soundIcon = button.querySelector(".video-mute-button__icon-sound");
  const mutedIcon = button.querySelector(".video-mute-button__icon-muted");
  const listeners = new AbortController();
  let muted = true;
  let connected = false;

  // The embed's getMuted mirrors its own API state, not the URL's muted=1, so
  // mute explicitly until the player answers; once connected, later `ready`
  // re-broadcasts must not undo a user unmute.
  function syncWithPlayer() {
    if (!connected) sendPlayerCommand(iframe, "mute");
    sendPlayerCommand(iframe, "getMuted");
  }

  function render() {
    button.setAttribute("aria-pressed", String(muted));
    soundIcon?.toggleAttribute("hidden", muted);
    mutedIcon?.toggleAttribute("hidden", !muted);
  }

  function onMessage(e: MessageEvent) {
    if (e.origin !== PLAYER_ORIGIN || e.source !== iframe.contentWindow) return;
    const message = parsePlayerMessage(e.data);
    if (!message) return;
    if (message.event === "ready") {
      syncWithPlayer();
    } else if (message.event === "getMuted") {
      connected = true;
      muted = message.value === true;
      render();
      button.classList.replace("hidden", "flex");
    }
  }

  window.addEventListener("message", onMessage, { signal: listeners.signal });
  document.addEventListener("astro:before-swap", function () {
    listeners.abort();
  }, { once: true });

  iframe.addEventListener("load", function () {
    syncWithPlayer();
    setTimeout(function () {
      if (connected || !iframe.isConnected) return;
      listeners.abort();
      button.remove();
      restoreNativeControls(iframe);
    }, HANDSHAKE_TIMEOUT_MS);
  }, { once: true });

  button.addEventListener("click", function () {
    muted = !muted;
    render();
    sendPlayerCommand(iframe, muted ? "mute" : "unmute");
    // Re-read so the button reflects the player's real state.
    sendPlayerCommand(iframe, "getMuted");
  });

  render();
}
