import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { homeForRole, ROUTES } from "@/common/routes";
import type { Role } from "@/generated/prisma/enums";
import { prisma } from "@/server/db/prisma";
import { getSessionStore, type SessionData } from "@/server/auth/session";

export const getSession = cache(async (): Promise<SessionData | null> => {
  const { userId, role, username } = await getSessionStore();
  return userId && role && username ? { userId, role, username } : null;
});

export const getCurrentUser = cache(async () => {
  const session = await getSession();
  if (!session) return null;
  return prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, username: true, role: true },
  });
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect(ROUTES.login);
  return user;
}

export async function requireRole(...roles: Role[]) {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect(homeForRole(user.role));
  return user;
}

export async function getAuthorizedUser(...roles: Role[]) {
  const user = await getCurrentUser();
  return user && roles.includes(user.role) ? user : null;
}
