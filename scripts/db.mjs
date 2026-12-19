import { existsSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";

import EmbeddedPostgres from "embedded-postgres";

// Local-only PostgreSQL for development. Production uses a managed DATABASE_URL.
const dataDir = path.resolve(".pgdata");
const pidFile = path.join(dataDir, "postmaster.pid");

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

function runningPid() {
  if (!existsSync(pidFile)) return null;
  const pid = Number(readFileSync(pidFile, "utf8").split(/\r?\n/)[0]);
  if (!Number.isInteger(pid) || pid <= 0) {
    rmSync(pidFile, { force: true });
    return null;
  }
  try {
    process.kill(pid, 0);
    return pid;
  } catch (error) {
    if (error.code === "EPERM") return pid;
    // Stale pid file left behind by an interrupted run.
    rmSync(pidFile, { force: true });
    return null;
  }
}

const alreadyRunning = runningPid();
if (alreadyRunning) {
  console.log(`Reusing PostgreSQL already running on port 55432 (PID ${alreadyRunning}).`);
} else {
  // initdb refuses to run against a directory that is already initialised.
  if (!existsSync(path.join(dataDir, "PG_VERSION"))) {
    await pg.initialise();
  }
  await pg.start();
}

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
  if (!alreadyRunning) await pg.stop().catch(() => {});
  process.exit(0);
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);

// Keep the process (and the server) alive.
await new Promise(() => {});
