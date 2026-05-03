import { defineNitroPlugin } from "nitropack/runtime/plugin";

export default defineNitroPlugin((nitroApp) => {
  // This is a runtime plugin, but we need a build-time export.
  // Actually, Nitro supports exporting DOs if they are in the entry.
});
