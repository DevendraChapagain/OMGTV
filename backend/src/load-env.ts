import fs from "node:fs";
import path from "node:path";

import dotenv from "dotenv";

/**
 * Absolute path to the backend package directory.
 *
 * - CommonJS (tsx in development, the esbuild production bundle): `__dirname`
 *   is `backend/src` or `backend/dist`, so its parent is `backend`.
 * - ESM (e.g. Vitest): npm exposes the manifest of the package being run.
 *
 * This deliberately avoids `import.meta`, which esbuild cannot represent in
 * the CommonJS production bundle.
 */
function backendDirectory(): string {
  if (typeof __dirname === "string") return path.resolve(__dirname, "..");

  const packageJson = process.env.npm_package_json;
  if (packageJson) return path.dirname(packageJson);

  return process.cwd();
}

/** Absolute path of `backend/.env`, independent of the working directory. */
export function resolveEnvFile(): string {
  return path.join(backendDirectory(), ".env");
}

/**
 * Load `backend/.env` for local development.
 *
 * Existing `process.env` values always win (dotenv never overrides them), so
 * Render-provided variables and shell overrides are preserved. In production
 * no `.env` file exists: this is a no-op and Render's environment is used.
 */
export function loadEnv(): void {
  const envFile = resolveEnvFile();
  if (!fs.existsSync(envFile)) return;
  dotenv.config({ path: envFile, quiet: true });
}
