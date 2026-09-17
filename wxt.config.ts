import { defineConfig } from "wxt";

export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  manifest: {
    name: "My Tracker",
    description: "A calm, local-first New Tab for personal project planning.",
    permissions: ["alarms", "notifications"],
    host_permissions: [],
    icons: {
      16: "icon-16.png",
      48: "icon-48.png",
      128: "icon-128.png",
    },
  },
});
