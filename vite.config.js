import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Settings keep their REACT_APP_ names, so the values already saved in Vercel still work.
export default defineConfig({
  plugins: [react()],
  envPrefix: ["REACT_APP_"],
  server: { port: 3000 },
});
