import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e", timeout: 60_000, fullyParallel: false, workers: 1, reporter: "list",
  webServer: { command: "rm -rf .e2e-data .e2e-uploads && npm run seed && npm run build && npm start -- -p 3210", url: "http://localhost:3210", reuseExistingServer: false, timeout: 240_000,
    env: { DATA_DIR: "./.e2e-data", UPLOAD_DIR: "./.e2e-uploads", NEXT_PUBLIC_SITE_URL: "http://localhost:3210", ADMIN_EMAIL: "admin@test.local", ADMIN_PASSWORD: "Test-Password-123" } },
  use: { baseURL: "http://localhost:3210" },
});
