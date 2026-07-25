import { defineManifest } from "@crxjs/vite-plugin";

export default defineManifest({
  manifest_version: 3,
  name: "Mindful Web",
  description: "Private, contextual reminders and a pause before posting.",
  version: "0.1.0",
  permissions: ["storage"],
  host_permissions: ["https://*/*", "http://*/*"],
  background: { service_worker: "src/background/serviceWorker.ts", type: "module" },
  action: { default_popup: "src/popup/index.html", default_title: "Mindful Web" },
  options_page: "src/options/index.html",
  content_scripts: [{
    matches: ["https://*/*", "http://*/*"],
    js: ["src/content/index.tsx"],
    run_at: "document_idle"
  }]
});
