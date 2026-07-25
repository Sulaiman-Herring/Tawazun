import { defineManifest } from "@crxjs/vite-plugin";
import manifest from "./manifest.json";

export default defineManifest({
  ...manifest,
  manifest_version: 3
});
