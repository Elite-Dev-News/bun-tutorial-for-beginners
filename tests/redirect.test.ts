import { describe, expect, test } from "bun:test";
import { shorten, start } from "./helpers";

describe("GET /:code", () => {
  test("redirects to the saved url with a 302", async () => {
    await using app = start();
    await shorten(app.url, '{"url": "https://bun.com/docs"}');
    const res = await fetch(new URL("/first1", app.url), {
      redirect: "manual",
    });
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("https://bun.com/docs");
  });

  test("answers 404 for an unknown code", async () => {
    await using app = start();
    const res = await fetch(new URL("/nope42", app.url));
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "no such link" });
  });
});

describe("GET /", () => {
  test("serves the HTML page", async () => {
    await using app = start();
    const res = await fetch(app.url);
    expect(res.headers.get("content-type")).toStartWith("text/html");
    expect(await res.text()).toContain("<h1>shorty</h1>");
  });
});
