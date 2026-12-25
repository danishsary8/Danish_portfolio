import { defineConfig } from "nitro/config";

export default defineConfig({
  routeRules: {
    // The only prerendered document is public and has no per-request data.
    "/": {
      headers: {
        "cache-control": "public, max-age=0, s-maxage=300, stale-while-revalidate=60",
      },
    },
  },
});
