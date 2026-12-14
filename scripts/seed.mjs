import pg from "pg";
import bcrypt from "bcryptjs";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL missing");
  process.exit(1);
}

const hash = (plain) => bcrypt.hashSync(plain, 10);

const client = new pg.Client({ connectionString: url });
await client.connect();

const users = [
  ["usr_orga", "Organizador A", "orga@catraca.test", hash("org-a-pass"), "organizer"],
  ["usr_orgb", "Organizador B", "orgb@catraca.test", hash("org-b-pass"), "organizer"],
  ["usr_ana", "Ana Participante", "ana@catraca.test", hash("ana-pass"), "participant"]
];

for (const u of users) {
  await client.query(
    `INSERT INTO users (id, name, email, password_hash, role)
     VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (email) DO UPDATE SET
       name = EXCLUDED.name,
       password_hash = EXCLUDED.password_hash,
       role = EXCLUDED.role`,
    u
  );
}

await client.query(
  `INSERT INTO partner_keys (key, label)
   VALUES ('catraca_partner_dev_key', 'Parceiro de desenvolvimento')
   ON CONFLICT (key) DO NOTHING`
);

await client.end();
console.log("seed ok");
