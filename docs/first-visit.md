# First visit to the portfolio

The public homepage uses React 19, TanStack Start and Router, Vite 8, Tailwind CSS and Nitro.
TanStack Query provides context, but the initial view reads local content. There is no initial
API call, database connection, authentication lookup, N+1 query or spinner to remove.
Web3Forms runs on submission. Jarvis uses local answers and optional Gemini requests.
Keep these interactions out of the public page cache.

## Changes in priority order

1. **Deliver the portrait once.** In `src/lib/assets.ts`, the profile uses the fingerprinted
   JPEG instead of embedding its identical bytes four times in HTML and again in JS.
   In `Hero` and `PortraitCard`, high fetch priority lets React emit one shared preload.
   Low priority for logos and the signature plus lazy loading in `Skills.Logo` keep 27
   other image hints out of the head.
2. **Remove per-visit rendering.** In `vite.config.ts`, TanStack prerenders only `/` and
   fails the build if rendering fails. This lets static hosting skip the server function
   even on the first edge miss. `SiteFooter` uses the same build year on both sides of
   hydration and then reads the visitor's current year.
   `nitro.config.ts` allows shared caches five minutes plus one minute of stale reuse
   during revalidation. Browsers revalidate. Hashed assets retain Nitro's one-year policy.
   Remove prerendering and public caching before introducing personalized HTML or per-request nonces.
3. **Paint without Google Fonts latency.** In `RootShell`, preload the stylesheet while
   the existing metric-matched fallback paints, then apply the fonts on hydration.
   The no-script path retains the stylesheet. Keep the local layout CSS synchronous to
   avoid an unstyled first frame. Check layout shift with live fonts before rollout.
4. **Defer interaction code.** In `ChatbotWidget`, import the chat on first open and keep
   it mounted so replies survive closing. The first opening pays for that chunk.
   In `AnimatedGithubIcon`, load SVG-only Lottie and its data together when visible.
   Reduced-motion visitors keep the static mark. The existing 3D badge remains lazy.
   Preserve the SSR sections and their anchor targets.

## Reproduce

From the repository root with Node 24 and npm 11, use the existing installation or run
`npm install --no-save`. The original lockfile lacks two peer entries for npm ci.

```sh
npx tsc --noEmit && npm test -- --run
npm run build && node scripts/check-first-visit.mjs
NITRO_PRESET=vercel npm run build && node scripts/check-first-visit.mjs .vercel/output/static
```

Local byte counts compare commit 710472b's Nitro Node SSR response with the new static
documents. The original JS file names and sizes matched the Cloudflare build.
Gzip is a per-file Node estimate. These subsets exclude CSS, other images and later imports.

| Resource | Original bytes | New bytes | Original gzip | New gzip |
| --- | ---: | ---: | ---: | ---: |
| HTML | 811811 | 373129 | 393951 | 60717 |
| Module preloads | 1253191 | 994785 | 441261 | 316701 |
| Separate JPEG | 0 | 82027 | 0 | 81744 |

## Deployment verification

Publish the entire Nitro output including static assets. Vercel and Cloudflare negotiate
compression at the edge. Avoid hard-coding Content-Encoding. Run twice on a deployment
using a real GET and inspect cache status, Age, Content-Encoding and Vary. A provider
may consume shared-cache directives internally. A static build does not warm every region.

```sh
curl -fsS -D - -o /dev/null -H 'Accept-Encoding: br, gzip' https://sarydanish.vercel.app/
```

Compare the median of at least five fresh-profile mobile visits per revision on the
same network and CPU settings. Record TTFB, FCP, LCP, CLS, and the LCP element, separating
edge hits and misses. Confirm the portrait downloads once and Jarvis waits for interaction.
If layout or cache behavior regresses, roll back the deployment and purge the homepage.
