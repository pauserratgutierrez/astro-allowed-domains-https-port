import node from "@astrojs/node";
import { defineConfig } from "astro/config";

export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
  security: {
    // The site is served at https://app.example through a proxy.
    allowedDomains: [{ hostname: "app.example", protocol: "https", port: "443" }],
  },
});
