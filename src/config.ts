export type Env = Readonly<Record<string, string | undefined>>;

export interface Config {
  readonly port: number;
  readonly baseUrl: string;
  readonly dbPath: string;
}

export function loadConfig(env: Env): Config {
  const port = Number(env.PORT ?? "3000");
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`PORT must be a number from 0 to 65535, got "${env.PORT}"`);
  }
  return {
    port,
    baseUrl: env.BASE_URL ?? `http://localhost:${port}`,
    dbPath: env.DB_PATH ?? "shorty.sqlite",
  };
}
