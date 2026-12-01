// INTENT: HTTP only. Validate -> call service -> send.
import type { FastifyInstance } from "fastify";
import { dayQuerySchema, monthQuerySchema } from "../schemas/history.schema.js";
import {
  getCalendarHistory,
  getDayHistory,
} from "../services/history.service.js";
import { formatZodError } from "../utils/zod.utils.js";

export async function historyRoutes(fastify: FastifyInstance) {
  
  fastify.get("/api/history/day", async (request, reply) => {
    const userId = request.userId;
    const result = dayQuerySchema.safeParse(request.query);
    if (!result.success) {
      return reply.status(400).send({ message: formatZodError(result.error) });
    }
    const data = await getDayHistory(userId, result.data.date);
    return reply
      .status(200)
      .send({ message: "daily history fetched successfully", data });
  });

  fastify.get("/api/history/calendar", async (request, reply) => {
    const userId = request.userId;
    const result = monthQuerySchema.safeParse(request.query);
    if (!result.success) {
      return reply.status(400).send({ message: formatZodError(result.error) });
    }
    const data = await getCalendarHistory(userId, result.data.month);
    return reply
      .status(200)
      .send({ message: "calendar history fetched successfully", data });
  });
}
