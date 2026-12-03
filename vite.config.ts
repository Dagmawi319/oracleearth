// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { cpSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
import type { Plugin } from "vite";

const CESIUM_DIRS = ["Workers", "Assets", "Widgets", "ThirdParty"] as const;
const MIME_TYPES: Record<string, string> = {
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  ".glsl": "text/plain; charset=utf-8",
};

function cesiumStaticAssets(): Plugin {
  const sourceRoot = resolve(process.cwd(), "node_modules/cesium/Build/Cesium");
  let copied = false;
  return {
    name: "cesium-static-assets",
    enforce: "pre",
    configureServer(server) {
      server.middlewares.use("/cesium", (req, res, next) => {
        const urlPath = (req.url ?? "").split("?")[0] ?? "";
        const relative = decodeURIComponent(urlPath).replace(/^\/+/, "");
        const allowed = CESIUM_DIRS.some((dir) => relative === dir || relative.startsWith(`${dir}/`));
        if (!allowed) {
          next();
          return;
        }
        const filePath = resolve(sourceRoot, relative);
        if (!filePath.startsWith(`${sourceRoot}${sep}`) || !existsSync(filePath) || !statSync(filePath).isFile()) {
          next();
          return;
        }
        const mime = MIME_TYPES[extname(filePath).toLowerCase()] ?? "application/octet-stream";
        res.setHeader("Content-Type", mime);
        res.end(readFileSync(filePath));
      });
    },
    writeBundle(options) {
      if (copied || !existsSync(sourceRoot)) return;
      const envName = (this as { environment?: { name?: string } }).environment?.name;
      if (envName && envName !== "client") return;
      const outDir = options.dir;
      if (!outDir) return;
      for (const dir of CESIUM_DIRS) {
        const src = resolve(sourceRoot, dir);
        const dest = resolve(outDir, "cesium", dir);
        if (existsSync(src)) {
          mkdirSync(dest, { recursive: true });
          cpSync(src, dest, { recursive: true });
        }
      }
      copied = true;
    },
  };
}

export default defineConfig({
  plugins: [cesiumStaticAssets()],
  vite: {
    define: { CESIUM_BASE_URL: JSON.stringify("/cesium") },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
