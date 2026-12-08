// Køres ved build: migrér og seed databasen, hvis DATABASE_URL er sat (fx på Vercel).
// Uden database springes trinnet over – sitet kører så med standardpriser og startartikler fra content/blog.
import { execSync } from "node:child_process";

if (!process.env.DATABASE_URL) {
  console.log("[db-setup] DATABASE_URL ikke sat – springer migrering og seed over");
  process.exit(0);
}
const run = (cmd) => execSync(cmd, { stdio: "inherit" });
run("npx prisma migrate deploy");
run("npx tsx prisma/seed.ts"); // idempotent: overskriver ikke eksisterende priser eller artikler
