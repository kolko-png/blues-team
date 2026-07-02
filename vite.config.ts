import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    // Code splitting per fitur berat (export libs) agar bundle awal kecil
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          "vendor-charts": ["recharts"],
          "vendor-export": ["jspdf", "jspdf-autotable", "exceljs"],
          "vendor-form": ["react-hook-form", "zod", "@hookform/resolvers"],
        },
      },
    },
  },
});
