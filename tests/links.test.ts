import { describe, expect, test } from "bun:test";
import { BadRequestError, newCode, readUrl } from "../src/links";

function post(body: string): Request {
  return new Request("http://test/api/links", { method: "POST", body });
}

describe("readUrl", () => {
  test("returns the url from a valid JSON body", async () => {
    const req = post('{"url": "https://bun.com/docs"}');
    expect(await readUrl(req)).toBe("https://bun.com/docs");
  });

  test("rejects a body that is not JSON", async () => {
    await expect(readUrl(post("not json"))).rejects.toThrow(
      new BadRequestError("body must be JSON"),
    );
  });

  test("rejects JSON without a url field", async () => {
    await expect(readUrl(post('{"link": "x"}'))).rejects.toThrow(
      new BadRequestError('body must look like {"url": "..."}'),
    );
  });

  test.each([
    ["a javascript: url", '{"url": "javascript:alert(1)"}'],
    ["text that is not a url", '{"url": "bun.com"}'],
    ["a url that is a number", '{"url": 42}'],
  ])("rejects %s", async (_name, body) => {
    await expect(readUrl(post(body))).rejects.toThrow(
      new BadRequestError("url must start with http:// or https://"),
    );
  });
});

describe("newCode", () => {
  test("makes a 6 character code from the short alphabet", () => {
    expect(newCode()).toMatch(/^[2-9a-hjkmnp-z]{6}$/);
  });
});
