import { execSync, spawn } from "node:child_process";

execSync("node scripts/wait-db.mjs", { stdio: "inherit" });
execSync("node scripts/migrate.mjs", { stdio: "inherit" });
execSync("node scripts/seed.mjs", { stdio: "inherit" });

const worker = spawn("node", ["worker/gateway.mjs"], { stdio: "inherit" });
const app = spawn("npx", ["next", "start", "-p", "3000"], {
  stdio: "inherit",
  env: { ...process.env, NODE_ENV: "production" }
});

function shutdown() {
  worker.kill("SIGTERM");
  app.kill("SIGTERM");
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

app.on("exit", (code) => {
  worker.kill("SIGTERM");
  process.exit(code ?? 1);
});
