import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type ProxyOptions } from "vite";

const defaultLocalAuthUrl = "http://127.0.0.1:4522";
const localAuthProxyPath = "/__local-auth";

function localAuthProxyOptionsForMode(mode: string): ProxyOptions {
  const env = loadEnv(mode, process.cwd(), "");
  const target = env["VITE_PUBLIC_LOCAL_AUTH_URL"] ?? defaultLocalAuthUrl;

  return {
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/__local-auth/u, ""),
    target,
  };
}

export default defineConfig(({ mode }) => {
  const localAuthProxyOptions = localAuthProxyOptionsForMode(mode);

  return {
    build: {
      sourcemap: true,
    },
    plugins: [react()],
    resolve: {
      tsconfigPaths: true,
    },
    server: {
      host: "127.0.0.1",
      port: 5173,
      proxy: {
        [localAuthProxyPath]: localAuthProxyOptions,
      },
      strictPort: true,
    },
    preview: {
      host: "127.0.0.1",
      port: 4173,
      proxy: {
        [localAuthProxyPath]: localAuthProxyOptions,
      },
      strictPort: true,
    },
  };
});
