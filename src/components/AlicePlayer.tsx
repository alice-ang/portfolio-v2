"use client";
import { useEffect, useRef, useState } from "react";
import { FaVolumeMute, FaVolumeUp } from "react-icons/fa";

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
  const [isMuted, setIsMuted] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const el = embedRef.current;
    if (!el) return;

    let cancelled = false;

    const setup = (IFrameAPI: SpotifyIFrameAPI) => {
      IFrameAPI.createController(
        el,
        { uri: SPOTIFY_TRACK_URI, width: "100%", height: "80" },
        (controller) => {
          if (cancelled) {
            controller.destroy();
            return;
          }
          controllerRef.current = controller;
          controller.addListener("ready", () => {
            setIsReady(true);
            // Browsers may block unmuted autoplay without prior user
            // interaction (notably Safari) — the visible control below
            // lets a visitor start/stop playback manually either way.
            controller.play();
          });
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

  const toggleMute = () => {
    const controller = controllerRef.current;
    if (!controller) return;

    if (isMuted) {
      controller.play();
    } else {
      controller.pause();
    }
    setIsMuted((prev) => !prev);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-palette-lightGrey/20 bg-palette-darkBackground py-2 pl-3 pr-2 shadow-lg">
      <p className="hidden whitespace-nowrap text-xs text-palette-lightGrey sm:inline">
        Who the F*** Is Alice{" "}
        <span className="font-bold text-palette-white">
          — Smokie &amp; Roy &quot;Chubby&quot; Brown
        </span>
      </p>
      <div ref={embedRef} className="h-0 w-0 overflow-hidden" />
      <button
        type="button"
        onClick={toggleMute}
        disabled={!isReady}
        aria-label={isMuted ? "Unmute Who the F*** Is Alice" : "Mute Who the F*** Is Alice"}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-palette-background text-palette-white transition-colors hover:bg-palette-yellow hover:text-palette-darkBackground disabled:opacity-50"
      >
        {isMuted ? <FaVolumeMute size={14} /> : <FaVolumeUp size={14} />}
      </button>
    </div>
  );
};
