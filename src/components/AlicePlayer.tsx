"use client";
import { useEffect, useRef } from "react";

// "Who the F*** Is Alice" (Remastered) — Smokie & Roy "Chubby" Brown
const SPOTIFY_TRACK_URI = "spotify:track:3QKEunPGgCUnuG4kQEjAX5";
const SPOTIFY_IFRAME_API_SRC = "https://open.spotify.com/embed/iframe-api/v1";
const SPOTIFY_IFRAME_API_SCRIPT_ID = "spotify-iframe-api";

type SpotifyEmbedController = {
  play: () => void;
  pause: () => void;
  addListener: (event: string, cb: (e?: unknown) => void) => void;
  destroy: () => void;
};

type SpotifyIFrameAPI = {
  createController: (
    element: HTMLElement,
    options: Record<string, unknown>,
    callback: (controller: SpotifyEmbedController) => void
  ) => void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (IFrameAPI: SpotifyIFrameAPI) => void;
  }
}

export const AlicePlayer = () => {
  const embedRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<SpotifyEmbedController | null>(null);

  useEffect(() => {
    const el = embedRef.current;
    if (!el) return;

    let cancelled = false;

    const setup = (IFrameAPI: SpotifyIFrameAPI) => {
      IFrameAPI.createController(
        el,
        { uri: SPOTIFY_TRACK_URI, width: "100%", height: "152" },
        (controller) => {
          if (cancelled) {
            controller.destroy();
            return;
          }
          controllerRef.current = controller;
          // Browsers may block unmuted autoplay without prior user
          // interaction (notably Safari) — the embed's own play button
          // still lets a visitor start playback manually either way.
          controller.addListener("ready", () => controller.play());
        }
      );
    };

    window.onSpotifyIframeApiReady = setup;

    if (!document.getElementById(SPOTIFY_IFRAME_API_SCRIPT_ID)) {
      const script = document.createElement("script");
      script.id = SPOTIFY_IFRAME_API_SCRIPT_ID;
      script.src = SPOTIFY_IFRAME_API_SRC;
      script.async = true;
      document.body.appendChild(script);
    }

    return () => {
      cancelled = true;
      controllerRef.current?.destroy();
      controllerRef.current = null;
    };
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-50 w-[280px]">
      <div ref={embedRef} />
    </div>
  );
};
