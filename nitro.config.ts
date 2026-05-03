export default defineNitroConfig({
  cloudflare: {
    durableObjects: {
      BrowserHarness: "src/harness.ts"
    }
  }
});
