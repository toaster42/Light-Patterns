/**
 * @typedef {{position: number, title: string, artist: string, album: string, flags: "missing_artist"[]}} Track
 * @typedef {{position: number, reason: "invalid_title" | "unsupported_item"}} Skip
 * @typedef {{name: string, tracks: Track[], skipped: Skip[]}} Playlist
 */

export const maxBytes = 10 * 1024 * 1024;
export const maxItems = 50_000;

// Only these diagnostics can be shown to the reader. Parser errors can contain file contents.
export class PlaylistError extends Error {}

/** @param {unknown} value */
function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * @param {unknown} input
 * @returns {{version: 1, playlists: Playlist[]}}
 */
export function transform(input) {
  if (!input || typeof input !== "object" || !("playlists" in input) || !Array.isArray(input.playlists)) {
    throw new PlaylistError("Choose the extracted Playlist1.json file. Liked songs from YourLibrary.json are unsupported.");
  }

  let total = 0;
  const playlists = input.playlists.map((source, index) => {
    const label = `Playlist ${index + 1}`;
    if (typeof source?.name !== "string" || !Array.isArray(source.items)) {
      throw new PlaylistError(`${label} needs a name and an items list. Check the extracted file.`);
    }
    total += source.items.length;
    if (total > maxItems) {
      throw new PlaylistError("Choose a smaller file with up to 50,000 items across all playlists.");
    }

    /** @type {Playlist} */
    const playlist = { name: clean(source.name) || label, tracks: [], skipped: [] };
    for (const [i, item] of source.items.entries()) {
      const position = i + 1;
      const track = item?.track;
      if (!track || typeof track !== "object" || Array.isArray(track)) {
        playlist.skipped.push({ position, reason: "unsupported_item" });
        continue;
      }
      const title = clean(track.trackName);
      if (!title) {
        playlist.skipped.push({ position, reason: "invalid_title" });
        continue;
      }
      const artist = clean(track.artistName);
      playlist.tracks.push({
        position, title, artist, album: clean(track.albumName),
        flags: artist ? [] : ["missing_artist"],
      });
    }
    return playlist;
  });
  return { version: 1, playlists };
}

/** @param {Blob} file */
export async function preparePlaylist(file) {
  if (file.size > maxBytes) {
    throw new PlaylistError("Choose an extracted JSON file of 10 MiB or less.");
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
    throw new PlaylistError("Extract the ZIP locally, then choose Playlist1.json.");
  }
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new PlaylistError("Choose a UTF-8 encoded Playlist1.json file.");
  }
  let input;
  try {
    input = JSON.parse(text);
  } catch {
    throw new PlaylistError("Invalid JSON. Choose the original extracted Playlist1.json file.");
  }
  return transform(input);
}
