import type { FastifyInstance } from "fastify";

export async function healthRoute(fastify: FastifyInstance) {
  fastify.get("/health", async (request, reply) => {
    return reply.status(200).send({ status: "ok" });
  });
}
