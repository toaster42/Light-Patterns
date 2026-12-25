export const metadata = {
  title: "Page unavailable offline · Light Patterns",
  robots: { index: false },
};

export default function OfflinePage() {
  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <h1 className="text-3xl font-semibold">This page isn’t saved offline</h1>
      <p className="my-5">
        Open the saved catalog or reconnect and reload this page. Visiting a
        service or changing an account requires an internet connection.
      </p>
      {/* Always request a full document when resuming from an unknown URL. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="font-semibold underline underline-offset-4" href="/">
        Open the catalog
      </a>
    </main>
  );
}
