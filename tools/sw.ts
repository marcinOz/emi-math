// The build prepends `files` and `version`. Keep the previous worker live
// until the last open game ends and all new resources have been cached.
declare const files: readonly string[];
declare const version: string;
if (!(self instanceof ServiceWorkerGlobalScope))
  throw new Error("Not a service worker");
const worker: ServiceWorkerGlobalScope = self;
const scope = worker.registration.scope;
// GitHub Pages projects share a single origin but must not evict each other.
const prefix = `kuchnia-bao:${new URL(scope).pathname}:`;
const cacheName = prefix + version;
worker.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(
          files.map(
            (path) => new Request(new URL(path, scope), { cache: "reload" }),
          ),
        ),
      ),
  );
});
worker.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== cacheName)
          await caches.delete(key);
      }
      await worker.clients.claim();
    })(),
  );
});
// Some mobile browsers request only a byte range when starting an MP3.
async function mediaRange(response: Response, header: string) {
  const range = /^bytes=(\d+)-(\d*)$/.exec(header);
  if (!range) return response;
  const data = await response.blob();
  const start = Number(range[1]),
    end = range[2] ? Math.min(data.size - 1, Number(range[2])) : data.size - 1;
  if (end < start)
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${data.size}` },
    });
  return new Response(data.slice(start, end + 1, data.type), {
    status: 206,
    headers: {
      "Content-Type": data.type,
      "Content-Range": `bytes ${start}-${end}/${data.size}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
    },
  });
}
worker.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(scope)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName);
      // Static, public files are invariant. Module requests may set a different
      // Origin header than addAll(), causing a miss on hosts with Vary: Origin.
      const response = await cache.match(
        req.mode === "navigate" ? new URL("index.html", scope) : req,
        { ignoreSearch: true, ignoreVary: true },
      );
      if (!response) return fetch(req);
      const range = req.headers.get("Range");
      return range ? mediaRange(response, range) : response;
    })(),
  );
});
