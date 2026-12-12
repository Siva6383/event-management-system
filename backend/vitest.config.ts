import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["./src/tests/setup.ts"],
    fileParallelism: false, // integration tests share one database
    testTimeout: 30_000,
    hookTimeout: 30_000,
    env: {
      NODE_ENV: "test",
      JWT_SECRET: "test-secret-for-vitest-only-1234567890",
      CLIENT_ORIGIN: "http://localhost:5173",
      // Must be a replica set (transactions). The DB name must contain "test".
      MONGODB_URI: process.env.MONGODB_URI_TEST ?? "mongodb://127.0.0.1:27017/ticketing_test?replicaSet=rs0",
    },
    coverage: { provider: "v8", include: ["src/**/*.ts"], exclude: ["src/tests/**", "src/server.ts", "src/scripts/**"] },
  },
});
