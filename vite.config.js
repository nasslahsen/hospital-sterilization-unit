import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// Static website that can be installed on a tablet and used offline.
export default defineConfig({
  base: "./",
  build: { chunkSizeWarningLimit: 1200 },
  plugins: [VitePWA({
    registerType: "autoUpdate",
    manifest: {
      name: "Unité de stérilisation centrale",
      short_name: "Stérilisation",
      lang: "fr",
      display: "standalone",
      background_color: "#ffffff",
      theme_color: "#14284b",
      icons: [{ src: "icon.svg", sizes: "any", type: "image/svg+xml" }],
    },
    workbox: { globPatterns: ["**/*.{js,css,html,svg,png,json,csv,webp,woff2}"] },
  })],
});
