import { defineConfig } from "vitest/config";

// Pin the root so Vitest doesn't pick up the sibling project's vite config.
export default defineConfig({
  root: import.meta.dirname,
  test: {
    include: ["tests/**/*.test.js"],
    environment: "node",
  },
});
