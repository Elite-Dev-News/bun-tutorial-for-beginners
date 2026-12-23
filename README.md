# Bun 1.5 tutorial for beginners: shorty, a link shortener

Companion repo for the Elite Dev News video: https://youtu.be/-tFrnKABVGA

`shorty` is a tiny link shortener built with nothing but Bun 1.5: TypeScript with no
build step, a web server with `Bun.serve` routes, a SQLite database with `bun:sqlite`,
a `.env` file Bun reads by itself, tests with `bun test`, a shell script with `Bun.$`,
and one executable file at the end.

## Quickstart

Needs Bun 1.5.0 or newer, and nothing else.

```bash
curl -fsSL https://bun.com/install | bash   # Windows: see https://bun.com/docs/installation
bun install
cp .env.example .env
bun run dev          # bun --hot: reloads on save and shows the dev error page
```

In another terminal:

```bash
curl -s --json '{"url":"https://bun.com/docs"}' localhost:8080/api/links
curl -s localhost:8080/api/links
curl -si localhost:8080/THE_CODE        # 302 Found, Location: https://bun.com/docs
```

## Commands

| Command | What it does |
|---|---|
| `bun run dev` | `bun --hot src/server.ts`, dev mode with the error page |
| `bun run start` | `bun src/server.ts`, production mode (Bun 1.5 default) |
| `bun test` | the 21 tests in `tests/` |
| `bun run typecheck` | `bun check`: Bun runs TypeScript but does not check types |
| `bun lint` / `bun fmt` | the built-in linter and formatter |
| `bun run backup` | `scripts/backup.ts`, copies the database with `Bun.$` |
| `bun run build` | bundles to `dist/server.js` (run it with `bun dist/server.js`) |
| `bun run compile` | `bun compile --trim` to one executable, `./shorty` |

## API

- `POST /api/links` with `{"url":"https://..."}` answers `201` with `{code, url, short}`,
  or `400` with a message for a body that is not JSON or not an http(s) URL.
- `GET /api/links` lists links, newest first.
- `GET /:code` redirects with `302`, or answers `404` with `{"error":"no such link"}`.
- `GET /` serves `public/index.html`.

## Settings

| Variable | Default |
|---|---|
| `PORT` | `3000` (`.env.example` sets `8080`) |
| `BASE_URL` | `http://localhost:PORT` |
| `DB_PATH` | `shorty.sqlite` |

## Things that surprised us (all shown in the video)

- `bun file.ts` runs TypeScript **without checking types**. Run `bun check`.
- `bun add` blocks a package's `postinstall` script and still exits 0
  (`Blocked 1 postinstall`). Check with `bun pm untrusted`, allow with `bun pm trust <pkg>`.
  Your own `trustedDependencies` list replaces Bun's built-in list.
- In Bun 1.5, `Bun.serve` runs in production mode unless you start it with `--hot` or
  `--watch`. An unhandled error then answers only `500 Something went wrong!`.
  `NODE_ENV=development` does not change that. `src/app.ts` has an `error` handler.
- `bun build --compile` made a 161 MB file here; `--trim` 88.8 MB; `bun compile` 72.3 MB;
  `bun compile --trim` 42.2 MB.
- The `bun compile` binary does **not** read `.env` (it listened on 3000, not 8080). Use
  `PORT=8080 ./shorty` or `--compile-autoload-dotenv`. Static files are not inside the
  binary, so run it from the project folder.
- `bun compile` runs your package.json `compile` script if you have one. Use
  `bun compile --no-script ...` to compile a file directly.

## Video chapters and code

| Chapter | Files |
|---|---|
| Start and run: bun init, TypeScript, .env | `package.json`, `tsconfig.json`, `.env.example`, `src/config.ts` |
| Packages: bun add, bun.lock, bunx, postinstall | `package.json`, `bun.lock` |
| Server and database | `src/app.ts`, `src/server.ts`, `src/db.ts`, `public/index.html`, `scripts/backup.ts` |
| Errors, reload, tests | `src/links.ts`, `src/app.ts`, `tests/` |
| Ship one file | `package.json` scripts `build` and `compile` |

Tested on Bun 1.5.0 on Linux x86_64.

## License

MIT, see [LICENSE](LICENSE).
