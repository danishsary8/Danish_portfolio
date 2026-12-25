// Run after a production build. Pass .vercel/output/static for the Vercel preset.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const root = process.argv[2] ?? ".output/public";
const html = readFileSync(join(root, "index.html"), "utf8");
assert.match(html, /<h1\b/);
assert.match(html, /Junior Full-Stack Developer/);
assert.match(html, /<link rel="canonical"/);
assert.match(html, /<meta property="og:title"/);
assert.doesNotMatch(html, /data:image\/jpeg;base64,/);
assert.doesNotMatch(
  html.replace(/<noscript>.*?<\/noscript>/gs, ""),
  /<link rel="stylesheet" href="https:\/\/fonts.googleapis.com/,
);

const images = [...html.matchAll(/<link rel="preload" as="image" href="([^"]+)"[^>]*>/g)];
assert.equal(images.length, 1, "Only the portrait should preload");
assert.match(images[0][0], /fetchPriority="high"/i);
const portrait = readFileSync(join(root, images[0][1]));
assert.deepEqual(portrait, readFileSync("src/assets/danish-photo.jpg"));

const modules = [...html.matchAll(/<link rel="modulepreload" href="([^"]+)"/g)];
assert.ok(modules.length);
let bytes = 0;
let gzip = 0;
for (const [, url] of modules) {
  assert.doesNotMatch(url, /JarvisChat|Lanyard|github-animation/);
  const js = readFileSync(join(root, url));
  assert.ok(!js.includes("data:image/jpeg;base64,"));
  bytes += js.length;
  gzip += gzipSync(js).length;
}
console.table({
  html: { bytes: Buffer.byteLength(html), gzip: gzipSync(html).length },
  modulePreloads: { bytes, gzip },
  portrait: { bytes: portrait.length, gzip: gzipSync(portrait).length },
});
