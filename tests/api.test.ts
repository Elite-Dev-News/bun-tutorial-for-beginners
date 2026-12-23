import { describe, expect, test } from "bun:test";
import type { LinkStore } from "../src/db";
import { shorten, start } from "./helpers";

describe("POST /api/links", () => {
  test("saves the link and answers 201 with its code", async () => {
    await using app = start();
    const res = await shorten(app.url, '{"url": "https://bun.com"}');
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({
      code: "first1",
      url: "https://bun.com",
      short: "https://s.io/first1",
    });
  });

  test("answers 400 for a body that is not JSON", async () => {
    await using app = start();
    const res = await shorten(app.url, "not json");
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "body must be JSON" });
    expect(app.logged).toEqual([]);
  });

  test("answers 500 and logs the error when saving fails", async () => {
    const failing: LinkStore = {
      add: () => {
        throw new Error("disk full");
      },
      find: () => null,
      list: () => [],
    };
    await using app = start(failing);
    const res = await shorten(app.url, '{"url": "https://bun.com"}');
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "server error" });
    expect(app.logged.map((err) => err.message)).toEqual(["disk full"]);
  });
});

describe("GET /api/links", () => {
  test("lists the newest link first", async () => {
    await using app = start();
    await shorten(app.url, '{"url": "https://a.com"}');
    await shorten(app.url, '{"url": "https://b.com"}');
    const res = await fetch(new URL("/api/links", app.url));
    expect(await res.json()).toEqual([
      { code: "second", url: "https://b.com" },
      { code: "first1", url: "https://a.com" },
    ]);
  });
});
