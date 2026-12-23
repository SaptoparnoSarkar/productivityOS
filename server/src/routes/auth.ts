import type { FastifyInstance } from "fastify";
import {
  signupSchema,
  verifyEmailSchema,
  signinSchema,
  resendCodeSchema,
} from "../schemas/auth.schema.js";
import {
  signupUser,
  verifyEmail,
  loginUser,
  resendVerificationCode,
  refreshToken,
  signOut,
} from "../services/auth.service.js";
import {
  ACCESS_TOKEN_OPTIONS,
  REFRESH_TOKEN_OPTIONS,
} from "../utils/auth.utils.js";
import { formatZodError } from "../utils/zod.utils.js";

export async function authRoutes(fastify: FastifyInstance) {
  const checkEmailLimit = fastify.createRateLimit({
    max: 5,
    timeWindow: "5 mins",
    keyGenerator: (request) => {
      const email = request.body as { email: string };
      return email.email.toLowerCase();
    },
  });

  const checkEmailVerificationLimit = fastify.createRateLimit({
    max: 5,
    timeWindow: "5 mins",
    keyGenerator: (request) => {
      const email = request.body as { email: string };
      return email.email.toLowerCase();
    },
  });

  //Sign-up  /auth/signup
  fastify.post("/auth/signup", async (request, reply) => {
    const result = signupSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ message: formatZodError(result.error) });
    }
    const response = await signupUser(
      result.data.email,
      result.data.password,
      result.data.timezone,
    );
    return reply.status(201).send(response);
  });

  //Verify Email /auth/verify-email
  fastify.post(
    "/auth/verify-email",
    { config: { rateLimit: { max: 5, timeWindow: "5 mins" } } },
    async (request, reply) => {
      const result = verifyEmailSchema.safeParse(request.body);
      if (!result.success) {
        return reply
          .status(400)
          .send({ message: formatZodError(result.error) });
      }

      const check = await checkEmailVerificationLimit(request);
      if (!check.isAllowed && check.isExceeded) {
        return reply
          .status(429)
          .send({ message: "Too many attempts. Retry after sometime" });
      }
      const response = await verifyEmail(result.data.email, result.data.code);

      reply.setCookie("access_token", response.token, ACCESS_TOKEN_OPTIONS);
      reply.setCookie(
        "refresh_token",
        response.refreshToken,
        REFRESH_TOKEN_OPTIONS,
      );

      return reply.status(200).send({ message: "Email Verified Successfully" });
    },
  );

  //Resend Code /auth/resend-code
  fastify.post(
    "/auth/resend-code",
    { config: { rateLimit: { max: 5, timeWindow: "5 mins" } } },
    async (request, reply) => {
      const result = resendCodeSchema.safeParse(request.body);
      if (!result.success) {
        return reply
          .status(400)
          .send({ message: formatZodError(result.error) });
      }
      const response = await resendVerificationCode(result.data.email);
      return reply.status(200).send({ message: response.message });
    },
  );

  //Sign-in  /auth/signin
  fastify.post(
    "/auth/signin",
    { config: { rateLimit: { max: 5, timeWindow: "5 mins" } } },
    async (request, reply) => {
      // temp log
      request.log.info(
        { ip: request.ip, xff: request.headers["x-forwarded-for"] },
        "ip check",
      );
      const result = signinSchema.safeParse(request.body);
      if (!result.success) {
        return reply
          .status(400)
          .send({ message: formatZodError(result.error) });
      }

      const check = await checkEmailLimit(request);
      if (!check.isAllowed && check.isExceeded) {
        return reply
          .status(429)
          .send({ message: "Limit Exceeded. Try again later." });
      }
      const response = await loginUser(result.data.email, result.data.password);

      reply.setCookie("access_token", response.token, ACCESS_TOKEN_OPTIONS);
      reply.setCookie(
        "refresh_token",
        response.refreshToken,
        REFRESH_TOKEN_OPTIONS,
      );

      return reply.status(200).send({ message: "User Logged In Successfully" });
    },
  );

  //Refresh-Token /auth/refresh-token
  fastify.post("/auth/refresh-token", async (request, reply) => {
    //Read refresh_token from the cookie
    const refresh_token = request.cookies.refresh_token;
    if (!refresh_token) {
      return reply.status(401).send({ message: "Refresh Token Not Found" });
    }

    const response = await refreshToken(refresh_token);
    reply.setCookie("access_token", response.token, ACCESS_TOKEN_OPTIONS);
    reply.setCookie(
      "refresh_token",
      response.refreshToken,
      REFRESH_TOKEN_OPTIONS,
    );
    return reply.status(200).send({ message: "Token Refreshed Successfully" });
  });

  //Sign-out /auth/sign-out
  fastify.post("/auth/signout", async (request, reply) => {
    //Read refresh_token from cookie
    const refresh_token = request.cookies.refresh_token;

    if (refresh_token) {
      await signOut(refresh_token);
    }
    reply.clearCookie("access_token", ACCESS_TOKEN_OPTIONS);
    reply.clearCookie("refresh_token", REFRESH_TOKEN_OPTIONS);
    return reply.status(200).send({ message: "Signed Out Successfully" });
  });
}

//Zod validation can be centralized/modularized
