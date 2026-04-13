import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite is the dev server + build tool. The react() plugin enables JSX + Fast Refresh.
// We use port 5174 because whisprclone already uses 5173.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
  },
});
