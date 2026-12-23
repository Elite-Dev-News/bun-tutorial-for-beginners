import { customAlphabet } from "nanoid";
import type { Link, LinkStore } from "./db";

export class BadRequestError extends Error {
  override name = "BadRequestError";
}

export const newCode = customAlphabet("23456789abcdefghjkmnpqrstuvwxyz", 6);

function isHttpUrl(text: string): boolean {
  const protocol = URL.parse(text)?.protocol;
  return protocol === "http:" || protocol === "https:";
}

export async function readUrl(req: Request): Promise<string> {
  let body: unknown;
  try {
    body = await req.json();
  } catch (err) {
    throw new BadRequestError("body must be JSON", { cause: err });
  }
  if (typeof body !== "object" || body === null || !("url" in body)) {
    throw new BadRequestError('body must look like {"url": "..."}');
  }
  if (typeof body.url !== "string" || !isHttpUrl(body.url)) {
    throw new BadRequestError("url must start with http:// or https://");
  }
  return body.url;
}

export interface LinkDeps {
  readonly store: LinkStore;
  readonly newCode: () => string;
  readonly baseUrl: string;
}

export interface CreatedLink extends Link {
  readonly short: string;
}

export async function createLink(
  req: Request,
  deps: LinkDeps,
): Promise<CreatedLink> {
  const link = { code: deps.newCode(), url: await readUrl(req) };
  deps.store.add(link);
  return { ...link, short: `${deps.baseUrl}/${link.code}` };
}
