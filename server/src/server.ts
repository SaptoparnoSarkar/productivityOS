import "dotenv/config";
import { pool } from "./config/db.js";
import redis from "./config/redis.js";
import Fastify from "fastify";
import fastifyCookie from "@fastify/cookie";
import authMiddleware from "./middleware/auth.middleware.js";
import { AppError } from "./utils/errors.js";
import fastifyCors from "@fastify/cors";
import type { FastifyError } from "fastify";

// Routes
import { authRoutes } from "./routes/auth.js";
import { xpRouter } from "./routes/xp.js";
import { checklistRoutes } from "./routes/checklist.js";
import { streakRoutes } from "./routes/streak.js";
import { dashboardRoutes } from "./routes/dashboard.js";
import { pomodoroRoutes } from "./routes/pomodoro.js";
import { weaknessRoutes } from "./routes/weakness.js";
import { showcaseRoutes } from "./routes/showcase.js";
import { milestoneRoutes } from "./routes/milestone.js";
import { checklistItemRoutes } from "./routes/checklistItem.js";
import { counterRoutes } from "./routes/counter.js";
import { subjectRoutes } from "./routes/subject.js";
import { historyRoutes } from "./routes/history.js";
import fastifyRateLimit from "@fastify/rate-limit";
import { healthRoute } from "./routes/health.js";
import {
  startStreakWorker,
  stopStreakWorker,
} from "./workers/streakContract.worker.js";

//Fastify Instance
const fastify = Fastify({
  logger: true,
  // Addresses of the proxies in front of this server. Unset = trust none.
  trustProxy: process.env.TRUST_PROXY || false,
});

const port = Number(process.env.PORT) || 4000;
const host = "0.0.0.0";

async function start() {
  try {
    //Verify DB first
    await pool.query("SELECT 1");
    fastify.log.info("Database connected check");

    //Verify Redis
    await redis.ping();
    fastify.log.info("Redis connected check");

    //Register Cors
    await fastify.register(fastifyCors, {
      origin: [
        "https://productivity-os-gilt.vercel.app",
        "http://localhost:3000",
      ],
      credentials: true,
      methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    });

    //Register Cookie Plugin
    await fastify.register(fastifyCookie, {
      secret: process.env.COOKIE_SECRET!,
    });
    fastify.log.info("fastify cookie plugin check");

    //Global Error Handler Class
    fastify.setErrorHandler<FastifyError>((err, req, reply) => {
      if (err instanceof AppError) {
        return reply.status(err.statusCode).send({ message: err.message });
      }
      if (err.statusCode === 429) {
        return reply
          .status(429)
          .send({ message: "You hit the rate limit. Slow Down." });
      }
      req.log.error(err);
      return reply.status(500).send({ message: "Internal Server Error" });
    });

    //Register Middleware
    await fastify.register(authMiddleware);
    fastify.log.info("auth middleware check");

    //Register Limiter
    await fastify.register(fastifyRateLimit, {
      global: false,
    });

    //Register routes
    await fastify.register(authRoutes);
    fastify.log.info("auth routes check");
    await fastify.register(subjectRoutes);
    fastify.log.info("subject routes check");
    await fastify.register(milestoneRoutes);
    fastify.log.info("milestone routes check");
    await fastify.register(checklistItemRoutes);
    fastify.log.info("checklistItem routes check");
    await fastify.register(counterRoutes);
    fastify.log.info("counter routes check");
    await fastify.register(checklistRoutes);
    fastify.log.info("checklist routes check");
    await fastify.register(xpRouter);
    fastify.log.info("xp routes check");
    await fastify.register(streakRoutes);
    fastify.log.info("weeklyStreak routes check");
    await fastify.register(dashboardRoutes);
    fastify.log.info("dashboardMetric route check");
    await fastify.register(pomodoroRoutes);
    fastify.log.info("pomodoro routes check");
    await fastify.register(weaknessRoutes);
    fastify.log.info("weakness routes check");
    await fastify.register(showcaseRoutes);
    fastify.log.info("showcase routes check");
    await fastify.register(historyRoutes);
    fastify.log.info("history routes check");
    await fastify.register(healthRoute);
    fastify.log.info("Health route check");

    //Start listening
    await fastify.listen({ port, host });
    if (process.env.RUN_WORKER === "true") {
      await startStreakWorker();
    }
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

let shuttingDown = false;
async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Shutting down: ${signal}`);

  try {
    await fastify.close();
    await stopStreakWorker();
    await pool.end();
    await redis.quit();
    process.exit(0);
  } catch (error) {
    console.error("Shutdown Failed", error);
    process.exit(1);
  }
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));

start();
