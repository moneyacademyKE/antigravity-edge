import { defineConfig } from "@solidjs/start/config";

export default defineConfig({
  server: {
    preset: "cloudflare_module",
    hooks: {
      "nitro:config"(config) {
        config.externals = config.externals || {};
        config.externals.external = config.externals.external || [];
        config.externals.external.push("cloudflare:workers", "@cloudflare/puppeteer");
      },
      "rollup:before"(nitro) {
        // Force the export in the final bundle
      }
    }
  },
  vite: {
    ssr: {
      external: ["cloudflare:workers", "@cloudflare/puppeteer"],
    },
    build: {
      rollupOptions: {
        external: ["node:async_hooks", "cloudflare:workers", "@cloudflare/puppeteer"],
      },
    },
  },
});
