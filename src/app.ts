import { BadRequestError, createLink, type LinkDeps } from "./links";

export interface AppOptions extends LinkDeps {
  readonly port: number;
  readonly logError: (err: Error) => void;
}

export function startServer(opts: AppOptions): Bun.Server<undefined> {
  return Bun.serve({
    port: opts.port,
    routes: {
      "/": Bun.file("public/index.html"),
      "/api/links": {
        GET: () => Response.json(opts.store.list()),
        POST: async (req) => {
          const created = await createLink(req, opts);
          return Response.json(created, { status: 201 });
        },
      },
      "/:code": (req) => {
        const link = opts.store.find(req.params.code);
        if (link === null) {
          return Response.json({ error: "no such link" }, { status: 404 });
        }
        return Response.redirect(link.url, 302);
      },
    },
    fetch: () => new Response("Not Found", { status: 404 }),
    error: (err) => {
      if (err instanceof BadRequestError) {
        return Response.json({ error: err.message }, { status: 400 });
      }
      opts.logError(err);
      return Response.json({ error: "server error" }, { status: 500 });
    },
  });
}
