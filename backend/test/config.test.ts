import path from "node:path";

import { describe, expect, it } from "vitest";

import { loadConfig } from "../src/config";
import { resolveEnvFile } from "../src/load-env";

describe("environment resolution", () => {
  it("resolves backend/.env from the package, not the working directory", () => {
    const envFile = resolveEnvFile();
    expect(path.basename(envFile)).toBe(".env");
    expect(path.basename(path.dirname(envFile))).toBe("backend");
  });

  it("uses development defaults when nothing is configured", () => {
    const config = loadConfig({});
    expect(config.nodeEnv).toBe("development");
    expect(config.port).toBe(4000);
    expect(config.host).toBe("0.0.0.0");
    expect(config.webOrigins).toEqual(["http://localhost:3000"]);
  });

  it("rejects an out-of-range port", () => {
    expect(() => loadConfig({ PORT: "99999" })).toThrow(/PORT/);
  });

  it("requires Supabase URL and service role key together", () => {
    expect(() =>
      loadConfig({ SUPABASE_URL: "https://example.supabase.co" }),
    ).toThrow(/SUPABASE/);
  });
});
