import { startServer } from "./app";
import { loadConfig } from "./config";
import { openStore } from "./db";
import { newCode } from "./links";

const config = loadConfig(Bun.env);
const store = openStore(config.dbPath);
const logError = (err: Error) => console.error(err);
const server = startServer({ ...config, store, newCode, logError });

console.log(`shorty is listening on ${server.url}`);
