import EmbeddedPostgres from "embedded-postgres";

// Local-only PostgreSQL for development. Production uses a managed DATABASE_URL.
const pg = new EmbeddedPostgres({
  databaseDir: ".pgdata",
  user: "postgres",
  password: "postgres",
  port: 55432,
  persistent: true,
  autoRehydrateSymlinks: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
  onLog: (message) => {
    if (/ready to accept connections|shut down/.test(message)) console.log(message);
  },
});

await pg.initialise();
await pg.start();

try {
  await pg.createDatabase("campuspulse");
  console.log("Created database campuspulse");
} catch {
  console.log("Database campuspulse already exists");
}

console.log("PostgreSQL ready on postgresql://postgres:postgres@localhost:55432/campuspulse");
console.log("Press Ctrl+C to stop.");

let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  await pg.stop().catch(() => {});
  process.exit(0);
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);

// Keep the process (and the server) alive.
await new Promise(() => {});
