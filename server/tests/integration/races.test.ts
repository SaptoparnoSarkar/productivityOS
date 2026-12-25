// Race condition tests: fire the same action many times at once and check it only "wins" once.
// Needs the local docker Postgres. Creates and drops its own database, so your data is untouched.
import "dotenv/config";
import { execFileSync } from "node:child_process";
import { Client } from "pg";
import { describe, it, expect, beforeAll, afterAll } from "vitest";

const DB = "pos_test_races";
const { POSTGRES_USER = "", POSTGRES_PASSWORD = "", DB_PORT } = process.env;
const url = (db: string) =>
  `postgresql://${encodeURIComponent(POSTGRES_USER)}:${encodeURIComponent(POSTGRES_PASSWORD)}@localhost:${DB_PORT}/${db}`;

// Must be set BEFORE the app's modules are imported, because db.ts reads it on import.
process.env.DATABASE_URL = url(DB);
process.env.RESEND_API_KEY = "re_fake_test";
process.env.RESEND_BASE_URL = "http://127.0.0.1:9"; // tests must never send real email
process.env.REDIS_URL = "redis://localhost:6379/15"; // not the database your app uses

const admin = new Client({ connectionString: url("postgres") });

let pool: typeof import("../../src/config/db.js").pool;
let subjects: typeof import("../../src/services/subject.service.js");
let counters: typeof import("../../src/services/counter.service.js");
let auth: typeof import("../../src/services/auth.service.js");
let hashToken: typeof import("../../src/utils/auth.utils.js").hashToken;

beforeAll(async () => {
  await admin.connect();
  await admin.query(`DROP DATABASE IF EXISTS ${DB} WITH (FORCE)`);
  await admin.query(`CREATE DATABASE ${DB}`);
  execFileSync(process.execPath, ["--import", "tsx", "src/db/migrate.ts"], {
    stdio: "pipe",
  });

  ({ pool } = await import("../../src/config/db.js"));
  subjects = await import("../../src/services/subject.service.js");
  counters = await import("../../src/services/counter.service.js");
  auth = await import("../../src/services/auth.service.js");
  ({ hashToken } = await import("../../src/utils/auth.utils.js"));

  // Open the pool's connections up front, so the "simultaneous" calls really do overlap.
  await Promise.all(
    Array.from({ length: 10 }, () => pool.query("SELECT pg_sleep(0.05)")),
  );
}, 60_000);

afterAll(async () => {
  await pool?.end();
  await admin.query(`DROP DATABASE IF EXISTS ${DB} WITH (FORCE)`);
  await admin.end();
});

const insertId = async (sql: string, values: unknown[]): Promise<number> =>
  (await pool.query(`${sql} RETURNING id`, values)).rows[0].id;

const newUser = (email: string) =>
  insertId(
    "INSERT INTO users (email, password_hash, is_verified) VALUES ($1, 'unused', true)",
    [email],
  );

// Runs the same action 8 times at once and returns how many succeeded.
const successes = async (action: () => Promise<unknown>) =>
  (await Promise.allSettled(Array.from({ length: 8 }, action))).filter(
    (r) => r.status === "fulfilled",
  ).length;

describe("completing a subject", () => {
  it("awards XP only once when requests arrive together", async () => {
    // Arrange: a subject whose only milestone is finished
    const userId = await newUser("subject@example.test");
    const subjectId = await insertId(
      "INSERT INTO subjects (user_id, type, title) VALUES ($1, 'completable', 'S')",
      [userId],
    );
    const milestoneId = await insertId(
      "INSERT INTO milestones (subject_id, type, title) VALUES ($1, 'counter', 'M')",
      [subjectId],
    );
    await pool.query(
      "INSERT INTO milestone_counters (milestone_id, current_value, target_value, unit) VALUES ($1, 1, 1, 'u')",
      [milestoneId],
    );

    // Act
    const won = await successes(() =>
      subjects.markSubjectComplete(userId, subjectId),
    );

    // Assert
    const { rows } = await pool.query(
      "SELECT COUNT(*)::int AS events, SUM(amount)::int AS xp FROM xp_events WHERE user_id = $1",
      [userId],
    );
    expect(won).toBe(1);
    expect(rows[0]).toEqual({ events: 1, xp: 500 });
  });
});

describe("refreshing a session", () => {
  const storeToken = async (userId: number, raw: string) =>
    pool.query(
      "INSERT INTO refresh_tokens (user_id, refresh_token_hash, expires_at) VALUES ($1, $2, NOW() + INTERVAL '1 day')",
      [userId, hashToken(raw)],
    );

  it("lets one refresh token be used only once, even at the same moment", async () => {
    const userId = await newUser("token@example.test");
    await storeToken(userId, "shared-token");

    const won = await successes(() => auth.refreshToken("shared-token"));

    const { rows } = await pool.query(
      "SELECT COUNT(*)::int AS live FROM refresh_tokens WHERE user_id = $1 AND revoked = false",
      [userId],
    );
    expect(won).toBe(1);
    expect(rows[0].live).toBe(1);
  });

  // Guards against a "fix" that breaks normal use.
  it("still rotates normally: the new token works and the old one does not", async () => {
    const userId = await newUser("rotate@example.test");
    await storeToken(userId, "first-token");

    const { refreshToken: second } = await auth.refreshToken("first-token");

    await expect(auth.refreshToken("first-token")).rejects.toThrow();
    await expect(auth.refreshToken(second)).resolves.toHaveProperty("token");
  });
});

describe("counter", () => {
  it("never goes below zero when requests arrive together", async () => {
    // Arrange: an active milestone whose counter is at 1
    const userId = await newUser("counter@example.test");
    const subjectId = await insertId(
      "INSERT INTO subjects (user_id, type, title) VALUES ($1, 'completable', 'S')",
      [userId],
    );
    const milestoneId = await insertId(
      "INSERT INTO milestones (subject_id, type, title, is_active) VALUES ($1, 'counter', 'M', true)",
      [subjectId],
    );
    await pool.query(
      "INSERT INTO milestone_counters (milestone_id, current_value, target_value, unit) VALUES ($1, 1, 5, 'u')",
      [milestoneId],
    );

    // Act: eight "minus one" requests at once
    const results = await Promise.allSettled(
      Array.from({ length: 8 }, () =>
        counters.incrementCounter(milestoneId, userId, -1),
      ),
    );

    // Assert: one wins, the rest get the normal error message, and the value stops at 0
    const { rows } = await pool.query(
      "SELECT current_value FROM milestone_counters WHERE milestone_id = $1",
      [milestoneId],
    );
    expect(rows[0].current_value).toBe(0);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    for (const r of results) {
      if (r.status === "rejected")
        expect(r.reason.message).toBe("Counter cannot go below zero");
    }
  });
});

describe("sign-up", () => {
  it("is refused by the server while sign-up is closed", async () => {
    // ACT + Assert: calling it should fail with this message
    await expect(
      auth.signupUser("bot@example.test", "P@ssw0rd!x2", "UTC"),
    ).rejects.toThrow("Sign-up is closed temporarily. Use Demo Email");

    const { rows } = await pool.query(
      "SELECT id FROM users WHERE email = 'bot@example.test'",
    );
    expect(rows).toHaveLength(0);
  });
});

describe("counter", () => {
  it("start counter from 0, do +1 expect it to be 1", async () => {
    const userId = await newUser("counter2@example.test");
    const subjectId = await insertId(
      "INSERT INTO subjects (user_id, type, title) VALUES ($1, 'completable', 'S')",
      [userId],
    );
    const milestoneId = await insertId(
      "INSERT INTO milestones (subject_id, type, title, is_active) VALUES ($1, 'counter', 'M', true)",
      [subjectId],
    );
    await pool.query(
      "INSERT INTO milestone_counters (milestone_id, current_value, target_value, unit) VALUES ($1, 0, 5, 'u')",
      [milestoneId],
    );

    await counters.incrementCounter(milestoneId, userId, 1);

    const { rows } = await pool.query(
      `SELECT current_value FROM milestone_counters WHERE milestone_id = $1`,
      [milestoneId],
    );

    expect(rows[0].current_value).toBe(1);
  });
});

//resend
describe("resend-code", () => {
  it("blocks one address after too many requests", async () => {
    // Arrange: a small server with just the rate limiter and the auth routes
    const { default: Fastify } = await import("fastify");
    const { default: rateLimit } = await import("@fastify/rate-limit");
    const { authRoutes } = await import("../../src/routes/auth.js");
    const app = Fastify();
    await app.register(rateLimit, { global: false });
    await app.register(authRoutes);

    // Act: six requests from the same address, each with a different email
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      const request = await app.inject({
        method: "POST",
        url: "/auth/resend-code",
        payload: { email: `nobody${i}@example.test` },
      });
      statuses.push(request.statusCode);
    }

    // Assert: the first give get through, the sixth is blocked
    expect(statuses.slice(0, 5)).toEqual([404, 404, 404, 404, 404]);
    expect(statuses[5]).toBe(429);
    await app.close();
  });
});
