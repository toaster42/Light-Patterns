import { openReview, saveReview } from "./reviewFiles";
import { ReviewError, type Review } from "./transferReview";

export type Request = { op: "open" | "resume"; file: Blob } | { op: "save"; review: Review };
export type Reply = { review: Review } | { blob: Blob } | { error: string };

self.onmessage = async ({ data }: MessageEvent<Request>) => {
  try {
    const reply: Reply = data.op === "save"
      ? { blob: saveReview(data.review) }
      : { review: await openReview(data.file, data.op) };
    self.postMessage(reply);
  } catch (error) {
    self.postMessage({
      error: error instanceof ReviewError ? error.message : "Could not process the review. Try again.",
    } satisfies Reply);
  }
};
