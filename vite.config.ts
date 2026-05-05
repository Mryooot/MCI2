import basicSsl from "@vitejs/plugin-basic-ssl";
import { defineConfig, type Plugin } from "vite";

/**
 * Wenn DEV_TUNNEL=1: Vite nur HTTP auf 127.0.0.1 (für cloudflared „quick tunnel“).
 * Sonst: HTTPS + LAN (basicSsl) für direkten Zugriff per https://192.168…
 */
const isTunnelMode: boolean = process.env.DEV_TUNNEL === "1";

/**
 * Schreibt beim Start einen Hinweis ins Terminal (HTTPS-only / falsche URL).
 */
function devServerReminderPlugin(): Plugin {
  return {
    name: "mci2-dev-server-reminder",
    configureServer(): void {
      if (isTunnelMode) {
        return;
      }
      setTimeout((): void => {
        console.log("");
        console.log("=== MCI2 / Handy im WLAN ============================================");
        console.log("Nur die Zeile „Network: https://192.168…“ nutzen (mit https, nicht http).");
        console.log("Falls der Browser „HTTP bei HTTPS-only“ meldet: du nutzt noch http://");
        console.log("oder ein Lesezeichen mit altem Port — dann: npm run dev:tunnel probieren.");
        console.log("Abgabe (Prof): npm run build → Ordner dist/ zippen, index.html mit Live Server öffnen.");
        console.log("====================================================================");
        console.log("");
      }, 400);
    },
  };
}

export default defineConfig({
  root: ".",
  publicDir: "public",
  /** Relativ: ZIP entpacken, index.html per Live Server — Pfade zu game.js & assets funktionieren. */
  base: "./",
  plugins: isTunnelMode ? [] : [basicSsl(), devServerReminderPlugin()],
  server: {
    host: isTunnelMode ? "127.0.0.1" : true,
    port: 5173,
    strictPort: true,
    https: isTunnelMode ? false : true,
  },
  build: {
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        entryFileNames: "game.js",
        chunkFileNames: "game.js",
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
});
