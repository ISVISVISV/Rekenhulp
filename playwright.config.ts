import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  use: {
    baseURL: "http://localhost:4173",
    ...devices["Pixel 5"],
    // Lokaal kan een bestaande Chrome gebruikt worden: CHROME_PATH=/pad/naar/chrome
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
    // Bij een mislukte test: trace en schermafbeelding in test-results/ (de CI uploadt die map, issue #244).
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: [
    {
      command: "npm run preview -w leidenwerkt -- --port 4173 --strictPort",
      url: "http://localhost:4173",
      reuseExistingServer: true,
    },
    // De tweede app (Leidengeldwijzer, nog niet gepubliceerd): e2e/leidengeldwijzer.spec.ts.
    {
      command: "npm run preview -w leidengeldwijzer -- --port 4174 --strictPort",
      url: "http://localhost:4174",
      reuseExistingServer: true,
    },
    // De startpagina: e2e/start.spec.ts.
    {
      command: "npm run preview -w start -- --port 4175 --strictPort",
      url: "http://localhost:4175",
      reuseExistingServer: true,
    },
  ],
});
