import type { ComponentProps } from "react";

// Offline snapshots contain documents, not Next's client navigation responses.
export default function CatalogLink(props: ComponentProps<"a">) {
  return <a {...props} />;
}
