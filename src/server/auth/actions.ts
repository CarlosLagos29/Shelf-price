"use server";

import { redirect } from "next/navigation";
import { homeForRole, ROUTES } from "@/common/routes";
import { loginSchema } from "@/common/schemas/auth";
import type { ActionResult } from "@/common/types";
import { getDummyPasswordHash, verifyPassword } from "@/server/auth/password";
import { getSessionStore } from "@/server/auth/session";
import { prisma } from "@/server/db/prisma";

const INVALID_CREDENTIALS = "Usuario o contraseña incorrectos.";

export async function login(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { ok: false, error: INVALID_CREDENTIALS };

  const user = await prisma.user.findUnique({
    where: { username: parsed.data.username },
    select: { id: true, username: true, role: true, passwordHash: true },
  });
  const passwordHash = user?.passwordHash ?? (await getDummyPasswordHash());
  const isValid = await verifyPassword(parsed.data.password, passwordHash);
  if (!user || !isValid) return { ok: false, error: INVALID_CREDENTIALS };

  const session = await getSessionStore();
  session.userId = user.id;
  session.role = user.role;
  session.username = user.username;
  await session.save();

  redirect(homeForRole(user.role));
}

export async function logout() {
  const session = await getSessionStore();
  session.destroy();
  redirect(ROUTES.login);
}
