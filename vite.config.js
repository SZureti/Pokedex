import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative asset paths work under any repository name or host.
  // This relies on hash routing in production (see src/router.jsx).
  base: process.env.NODE_ENV === "production" ? "./" : "/",
});
