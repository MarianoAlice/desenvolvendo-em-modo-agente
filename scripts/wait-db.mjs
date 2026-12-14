import pg from "pg";

const url = process.env.DATABASE_URL;
for (let i = 0; i < 60; i++) {
  try {
    const c = new pg.Client({ connectionString: url });
    await c.connect();
    await c.query("SELECT 1");
    await c.end();
    process.exit(0);
  } catch {
    await new Promise((r) => setTimeout(r, 1000));
  }
}
console.error("database not ready");
process.exit(1);
