/**
 * Normalizes Spotify's Playlist1.json export into a clean track list
 * suitable for YouTube Music matching.
 *
 * @param {object} spotifyPlaylistJson - Parsed contents of Spotify's Playlist1.json
 * @returns {{ playlists: Array<{ name: string, tracks: Array<{ title: string, artist: string, album: string }> }> }}
 */
export function transform(spotifyPlaylistJson) {
  const rawPlaylists = Array.isArray(spotifyPlaylistJson?.playlists)
    ? spotifyPlaylistJson.playlists
    : [];

  const playlists = rawPlaylists.map((pl) => {
    const items = Array.isArray(pl.items) ? pl.items : [];
    const tracks = items
      .filter((item) => item?.track?.trackName)
      .map((item) => ({
        title: String(item.track.trackName).trim(),
        artist: String(item.track.artistName ?? "").trim(),
        album: String(item.track.albumName ?? "").trim(),
      }));

    return {
      name: String(pl.name ?? "Untitled Playlist").trim(),
      tracks,
    };
  });

  return { playlists };
}