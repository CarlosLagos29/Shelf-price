import "server-only";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  SESSION_SECRET: z.string().min(32),
  SALE_VOID_WINDOW_MINUTES: z.coerce.number().int().positive().default(30),
  DEMO_MODE: z.stringbool().default(false),
});

export const env = envSchema.parse(process.env);
