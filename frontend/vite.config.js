import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      "/uploads": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: "dist",
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          charts: ["recharts"],
          maps: ["leaflet", "leaflet.heat", "leaflet.markercluster"],
          maplibre: ["maplibre-gl"],
          three: ["three", "@react-three/fiber"],
          motion: ["gsap", "framer-motion"],
          i18n: ["i18next", "react-i18next"],
        },
      },
    },
  },
});