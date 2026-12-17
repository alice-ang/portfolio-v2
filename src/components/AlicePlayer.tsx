// "Who the F*** Is Alice" (Remastered) — Smokie & Roy "Chubby" Brown
const SPOTIFY_TRACK_ID = "3QKEunPGgCUnuG4kQEjAX5";

export const AlicePlayer = () => {
  return (
    <div className="fixed bottom-4 right-4 z-50 w-[280px]">
      <iframe
        src={`https://open.spotify.com/embed/track/${SPOTIFY_TRACK_ID}?utm_source=generated`}
        width="100%"
        height="152"
        frameBorder="0"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        title="Who the F*** Is Alice - Smokie & Roy Chubby Brown"
      />
    </div>
  );
};
