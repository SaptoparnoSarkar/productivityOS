import { pool } from "../config/db.js";
import redis from "../config/redis.js";
import {
  startStreakWorker,
  stopStreakWorker,
} from "./streakContract.worker.js";

await startStreakWorker();

let shuttingDown = false;
export async function shutdownStreakWorker(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Shutting down: ${signal}`);

  try {
    await stopStreakWorker();
    await pool.end();
    await redis.quit();
    process.exit(0);
  } catch (error) {
    console.error("Shutdown Failed", error);
    process.exit(1);
  }
}

process.on("SIGTERM", () => void shutdownStreakWorker("SIGTERM"));
process.on("SIGINT", () => void shutdownStreakWorker("SIGINT"));
