import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";
import { federation } from "@module-federation/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const publicUrl = env.PUBLIC_URL;

  return {
    base: publicUrl, // assets do remote sempre com URL absoluta
    server: { port: 3001, origin: publicUrl, cors: true },
    preview: { port: 3001, cors: true },
    plugins: [
      vue(),
      tailwindcss(),
      federation({
        name: "mfe_store_catalog_vue",
        filename: "remoteEntry.js",
        manifest: true,
        exposes: { "./mount": "./src/mount.ts" },
        shared: { vue: { singleton: true } },
      }),
    ],
    build: { target: "chrome89" },
  };
});
