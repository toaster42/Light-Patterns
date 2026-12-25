import { execFileSync, spawn } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer, get } from "node:http";
import { once } from "node:events";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";

export const oldGuide = "/patterns/spotify/cancel-subscription";
export const newGuide = "/patterns/spotify/starfruit";
const app = ".next/server/app";
const inventory = "/offline-inventory.json";

export async function production() {
  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "0"],
    { stdio: ["ignore", "pipe", "inherit"] },
  );
  try {
    const origin = await new Promise<string>((resolve, reject) => {
      const timer = setTimeout(
        () => reject(Error("Next startup timeout")),
        30000,
      );
      server.stdout.on("data", (chunk) => {
        const url = String(chunk).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
        if (url) {
          clearTimeout(timer);
          resolve(url);
        }
      });
      server.on("exit", () => {
        clearTimeout(timer);
        reject(Error("Next stopped"));
      });
    });
    const response = await fetch(origin + inventory);
    assert.equal(response.status, 200, "Run npm run build before test:pwa");
    const snapshot: { version: string; urls: string[] } = await response.json();
    assert.equal(
      snapshot.version,
      readFileSync(".next/BUILD_ID", "utf8").trim(),
    );
    return { origin, snapshot, close: () => server.kill() };
  } catch (error) {
    server.kill();
    throw error;
  }
}

// Replace one rendered guide in an isolated workspace. Run the production
// indexer and inventory builder against this second catalog, sharing static JS.
function secondBuild() {
  const cwd = mkdtempSync(join(tmpdir(), "light-patterns-pwa-"));
  const resources = new Map<string, Buffer>();
  const replace = (path: string) =>
    readFileSync(path, "utf8")
      .replaceAll("cancel-subscription", "starfruit")
      .replaceAll("Cancel Spotify Premium Subscription", "Starfruit guide");
  try {
    for (const path of [
      "patterns",
      "migrations",
      ".next/static",
      "public/icons",
      "src/app/sw.ts",
      "src/app/favicon.ico",
      "src/lib/offline/protocol.ts",
    ]) {
      cpSync(path, join(cwd, path), { recursive: true });
    }
    const source = oldGuide.slice(1) + ".md";
    rmSync(join(cwd, source));
    writeFileSync(join(cwd, newGuide + ".md"), replace(source));
    writeFileSync(join(cwd, ".next/BUILD_ID"), "second-build");
    for (const url of [
      "/",
      ...JSON.parse(readFileSync("public" + inventory, "utf8")).urls.filter(
        (url: string) => /^\/(patterns|migrations)\//.test(url),
      ),
    ]) {
      const path = app + (url === "/" ? "/index" : url) + ".html";
      const updated = url === oldGuide ? newGuide : url;
      const body = Buffer.from(replace(path));
      resources.set(updated, body);
      const output = join(cwd, path.replace(oldGuide, newGuide));
      mkdirSync(join(output, ".."), { recursive: true });
      writeFileSync(output, body);
    }
    execFileSync(
      process.execPath,
      [
        resolve("node_modules/pagefind/lib/runner/bin.cjs"),
        "--site",
        app,
        "--output-path",
        "public/pagefind",
      ],
      { cwd },
    );
    execFileSync(
      process.execPath,
      [
        resolve("node_modules/tsx/dist/cli.mjs"),
        resolve("scripts/pwa/build.ts"),
      ],
      { cwd },
    );
    const bytes = readFileSync(join(cwd, "public", inventory));
    const urls: string[] = JSON.parse(bytes.toString("utf8")).urls;
    assert.ok(urls.includes(newGuide) && !urls.includes(oldGuide));
    resources.set(inventory, bytes);
    for (const url of [
      "/sw.js",
      ...urls.filter((url) => url.startsWith("/pagefind/")),
    ]) {
      resources.set(url, readFileSync(join(cwd, "public", url)));
    }
    return resources;
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

// Use a loopback proxy because page routing cannot intercept all service
// worker requests. No failure injection runs inside the shipped application.
export async function testOrigin(upstream: string) {
  const second = secondBuild();
  const mode = { updated: false, interrupt: false, quota: false };
  const server = createServer((request, response) => {
    const url = request.url!;
    const path = url.split("?")[0];
    response.setHeader("Cache-Control", "no-cache");
    if (mode.interrupt && path === "/offline") {
      response.destroy();
      return;
    }
    if (mode.quota && path === "/sw.js") {
      response.setHeader("Content-Type", "application/javascript");
      response.end(
        'Cache.prototype.put = async () => { throw new DOMException("full", "QuotaExceededError") };\n' +
          readFileSync("public/sw.js", "utf8"),
      );
      return;
    }
    if (mode.updated) {
      if (path === oldGuide) {
        response.writeHead(404).end();
        return;
      }
      const content = second.get(path);
      if (content) {
        response.setHeader(
          "Content-Type",
          path.endsWith(".js")
            ? "application/javascript"
            : path.endsWith(".json")
              ? "application/json"
              : path.startsWith("/pagefind")
                ? "application/octet-stream"
                : "text/html; charset=utf-8",
        );
        response.end(content);
        return;
      }
    }
    get(upstream + url, (upstreamResponse) => {
      response.writeHead(
        upstreamResponse.statusCode!,
        upstreamResponse.headers,
      );
      upstreamResponse.pipe(response);
    }).on("error", () => response.destroy());
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  assert.ok(address && typeof address === "object");
  return {
    origin: "http://127.0.0.1:" + address.port,
    mode,
    close: () => {
      server.close();
      server.closeAllConnections();
    },
  };
}
