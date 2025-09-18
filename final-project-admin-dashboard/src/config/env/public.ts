import { env } from "next-runtime-env";
import { z } from "zod";

// schema
const publicEnvSchema = z.object({
  SOCKET_URL: z.url().default(""),
  API_BASE_URL: z.url().default(""),
});

// env variables
const _publicEnv = {
  // SOCKET_URL: process.env.NEXT_PUBLIC_SOCKET_URL,
  // API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  SOCKET_URL: env("NEXT_PUBLIC_SOCKET_URL"),
  API_BASE_URL: env("NEXT_PUBLIC_API_BASE_URL"),
};

export const publicEnv = publicEnvSchema.parse(_publicEnv);
