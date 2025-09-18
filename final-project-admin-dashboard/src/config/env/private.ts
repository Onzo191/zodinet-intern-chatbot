import { z } from "zod";

// schema
const privateEnvSchema = z.object({
  NEXTAUTH_URL: z.url().optional(),
  NEXTAUTH_SECRET: z.string().optional(),
});

// env variables
const _privateEnv = {
  NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
};

// export
export const privateEnv = privateEnvSchema.parse(_privateEnv);
