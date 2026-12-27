import { PlaylistError, preparePlaylist } from "../../../transforms/spotify-to-yt-music.js";

export type Reply =
  | { error: string }
  | { list: Awaited<ReturnType<typeof preparePlaylist>>; download: Blob };

self.onmessage = async ({ data }: MessageEvent<Blob>) => {
  try {
    const list = await preparePlaylist(data);
    const download = new Blob([JSON.stringify(list)], { type: "application/json" });
    self.postMessage({ list, download } satisfies Reply);
  } catch (error) {
    self.postMessage({
      error: error instanceof PlaylistError
        ? error.message
        : "Could not read the file. Choose it again or try the sample.",
    } satisfies Reply);
  }
};
