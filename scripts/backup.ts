import { $ } from "bun";
import { loadConfig } from "../src/config";

const { dbPath } = loadConfig(Bun.env);
const stamp = new Date().toISOString().slice(0, 19).replaceAll(":", "-");
const target = `backups/shorty-${stamp}.sqlite`;

await $`mkdir -p backups`;
await $`cp ${dbPath} ${target}`;
console.log(`copied ${dbPath} to ${target}`);

const count = (await $`ls backups`.text()).trim().split("\n").length;
console.log(`backups folder now holds ${count} file(s)`);
