import { startReview } from "./transferReview";
import { transform } from "../../../transforms/spotify-to-yt-music.js";
import { playlistSample } from "./playlistSample";

export function reviewSample() {
  const source = transform(playlistSample);
  for (const track of source.playlists[0].tracks) {
    if (track.title === "Southbound") track.album = "Between Stations (studio)";
  }
  source.playlists[1].tracks.push(
    { position: 3, title: "Paper boats", artist: "Ink", album: "Studio", flags: [] },
    { position: 4, title: "High tide", artist: "Harbor", album: "", flags: [] },
  );
  return startReview(source, [
    { label: "A", items: [
      { position: 1, title: "Southbound", artist: "Fern Atlas", album: "Between Stations (studio)" },
      { position: 2, title: "Southbound", artist: "Fern Atlas", album: "Live" },
      { position: 3, title: "Canal lights", artist: "Vale" },
      { position: 4, title: "Canal lights", artist: "North" },
    ] },
    { label: "B", items: [
      { position: 1, title: "Paper boats", artist: "Ink", album: "Live" },
      { position: 2, title: "Evening bell", artist: "Lake" },
    ] },
  ]);
}
