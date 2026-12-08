import "server-only";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "@/common/constants";
import type { Role } from "@/generated/prisma/enums";
import { env } from "@/server/env";

const SESSION_TTL_SECONDS = 12 * 60 * 60;

export type SessionData = {
  userId: string;
  role: Role;
  username: string;
};

export async function getSessionStore() {
  return getIronSession<SessionData>(await cookies(), {
    cookieName: SESSION_COOKIE_NAME,
    password: env.SESSION_SECRET,
    ttl: SESSION_TTL_SECONDS,
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    },
  });
}
