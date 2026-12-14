import { execSync } from "node:child_process";

execSync("docker compose down --remove-orphans", { stdio: "inherit" });
console.log("ambiente derrubado");
