export type Guide = {
  path: string;
  title: string;
  status: string;
  date: string;
};

type Pagefind = {
  search: (query: string) => Promise<{
    results: Array<{ data: () => Promise<{ url: string }> }>;
  }>;
};

export async function searchCatalog(query: string, catalog: Guide[]) {
  // Pagefind emits this module after Next bundles the app. Keep the import
  // native so the browser (or its offline snapshot) resolves the runtime.
  const modulePath = "/pagefind/pagefind.js";
  const pagefind: Pagefind = await import(
    /* webpackIgnore: true */ /* turbopackIgnore: true */ modulePath
  );
  const { results } = await pagefind.search(query);
  const routes = new Map(catalog.map((entry) => [entry.path, entry]));
  const paths = await Promise.all(
    results.map(async (result) => {
      const { url } = await result.data();
      return new URL(url, location.origin).pathname.replace(/(?:\.html|\/)$/, "");
    }),
  );
  // Only vetted catalog entries supply links and text, never index fragments.
  return [...new Set(paths)].flatMap((path) => routes.get(path) ?? []);
}
