import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import fa from "./src/i18n/locales/fa.json" with { type: "json" };

const rootDir = path.dirname(fileURLToPath(import.meta.url));
// Keep a single source of truth for copy, but don't ship all dashboard text
// to guests who only open the home page.
const { app, landing, common, languages, settings, nav, headquartersInfo, headquartersPhones } = fa;

/** PM2 on the public host has no nginx WebSocket proxy; HMR only matters locally. */
function disableHmrOnPublicDevServer() {
  if (process.env.ENABLE_HMR === "1" || process.env.ENABLE_HMR === "true") {
    return false;
  }
  if (process.env.DISABLE_HMR === "1" || process.env.DISABLE_HMR === "true") {
    return true;
  }
  return process.env.pm_id !== undefined || Boolean(process.env.PM2_HOME);
}

export default defineConfig(({ command }) => {
  if (command === "serve") {
    process.env.NODE_ENV = "development";
  }

  const disableHmr = disableHmrOnPublicDevServer();

  return {
    plugins: [react(), tailwindcss()],
    define: {
      __LANDING_FA__: { app, landing, common, languages, settings, nav, headquartersInfo, headquartersPhones },
    },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            // Group only static dependencies. A generic vendor chunk would also
            // download maps, charts and the picker on every public visit.
            groups: [
              { name: "runtime", tags: ["$initial"], test: /[\\/]node_modules[\\/]/, priority: 2 },
              { name: "shared", tags: ["$initial"], minShareCount: 2 },
            ],
          },
        },
      },
    },
    resolve: {
      alias: {
        "@": path.resolve(rootDir, "src"),
      },
    },
    server: {
      host: "127.0.0.1",
      port: 5173,

      allowedHosts: [
        "ziyarat8.ir",
        "www.ziyarat8.ir",
        "ziyarat8.com",
        "www.ziyarat8.com",
      ],

      hmr: disableHmr ? false : undefined,
      watch: disableHmr ? null : undefined,

      proxy: {
        "/api": {
          target: "http://127.0.0.1:5000",
          changeOrigin: true,
        },
      },
    },
  };
});
