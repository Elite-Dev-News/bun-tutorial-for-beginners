import { startServer } from "../src/app";
import { openStore, type LinkStore } from "../src/db";

export interface TestServer extends AsyncDisposable {
  readonly url: URL;
  readonly logged: Error[];
}

export function start(store: LinkStore = openStore(":memory:")): TestServer {
  const codes = ["first1", "second"];
  const logged: Error[] = [];
  const server = startServer({
    port: 0,
    baseUrl: "https://s.io",
    store,
    newCode: () => codes.shift() ?? "spare1",
    logError: (err) => logged.push(err),
  });
  return {
    url: server.url,
    logged,
    [Symbol.asyncDispose]: () => server.stop(true),
  };
}

export function shorten(base: URL, body: string): Promise<Response> {
  return fetch(new URL("/api/links", base), { method: "POST", body });
}
