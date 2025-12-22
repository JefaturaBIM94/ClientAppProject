import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  // Mantén web/public para que /vite.svg siga existiendo
  publicDir: "public",

  // Sirve tu carpeta externa resources bajo la URL /resources
  server: {
    fs: {
      // Permite servir archivos fuera de /web
      allow: [
        path.resolve(__dirname, ".."), // ClientAppProject
      ],
    },
  },
});
