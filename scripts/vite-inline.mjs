import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { build, createServer, preview } from "vite";
import { createApp } from "../server/app.js";

const command = process.argv[2] || "dev";
const sharedConfig = {
  configFile: false,
  root: process.cwd(),
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    noDiscovery: true,
    include: []
  },
  server: {
    proxy: {
      "/api": "http://localhost:3001"
    }
  }
};

function startApiServer() {
  const app = createApp();
  return new Promise((resolve, reject) => {
    const apiServer = app.listen(3001, () => {
      apiServer.requestTimeout = 15000;
      apiServer.headersTimeout = 16000;
      console.log("Mail API listening on http://localhost:3001");
      resolve(apiServer);
    });
    apiServer.once("error", reject);
  });
}

if (command === "build") {
  await build({
    ...sharedConfig,
    build: {
      outDir: "dist",
      emptyOutDir: true
    }
  });
} else if (command === "preview") {
  await startApiServer();
  const server = await preview({
    ...sharedConfig,
    preview: {
      host: "0.0.0.0",
      port: 4173,
      proxy: sharedConfig.server.proxy
    }
  });

  server.printUrls();
} else {
  await startApiServer();
  const server = await createServer({
    ...sharedConfig,
    server: {
      ...sharedConfig.server,
      host: "0.0.0.0",
      port: 5173
    }
  });

  await server.listen();
  server.printUrls();
}
