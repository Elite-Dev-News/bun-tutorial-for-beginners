import { describe, expect, test } from "bun:test";
import { loadConfig } from "../src/config";

describe("loadConfig", () => {
  test("uses defaults when nothing is set", () => {
    expect(loadConfig({})).toEqual({
      port: 3000,
      baseUrl: "http://localhost:3000",
      dbPath: "shorty.sqlite",
    });
  });

  test("reads every value from the environment", () => {
    const env = { PORT: "8080", BASE_URL: "https://s.io", DB_PATH: "a.db" };
    expect(loadConfig(env)).toEqual({
      port: 8080,
      baseUrl: "https://s.io",
      dbPath: "a.db",
    });
  });

  test("accepts the highest port, 65535", () => {
    expect(loadConfig({ PORT: "65535" }).port).toBe(65535);
  });

  test.each(["abc", "65536", "-1", "80.5"])("rejects PORT=%s", (port) => {
    expect(() => loadConfig({ PORT: port })).toThrow(
      `PORT must be a number from 0 to 65535, got "${port}"`,
    );
  });
});
