import worker from "../.output/server/index.mjs";

// Nitro annotates the request with Cloudflare metadata. srvx's ip is read-only.
export default {
  fetch(request) {
    return worker.fetch(
      new Request(request.url, {
        method: request.method,
        headers: request.headers,
        body: request.body,
        duplex: "half",
        signal: request.signal,
      }),
      {},
      {
        waitUntil(task) {
          Promise.resolve(task).catch(console.error);
        },
      },
    );
  },
};
