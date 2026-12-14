import { execSync } from "node:child_process";

execSync("docker compose up -d --build", { stdio: "inherit" });

const url = "http://localhost:3000";
for (let i = 0; i < 90; i++) {
  try {
    const res = await fetch(url);
    if (res.status > 0) {
      console.log(`Catraca no ar em ${url}`);
      process.exit(0);
    }
  } catch {
    await new Promise((r) => setTimeout(r, 2000));
  }
}
console.error("timeout esperando o produto em", url);
process.exit(1);
