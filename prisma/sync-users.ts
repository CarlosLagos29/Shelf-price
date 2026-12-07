import { z } from "zod";
import { Role } from "@/generated/prisma/client";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { prisma } from "@/server/db/prisma";

const username = z.string().trim().min(3).max(120);
const password = z.string().min(8);

const accountsSchema = z
  .object({
    OWNER_USERNAME: username,
    OWNER_PASSWORD: password,
    EMPLOYEE_USERNAME: username.optional(),
    EMPLOYEE_PASSWORD: password.optional(),
  })
  .refine((env) => !env.EMPLOYEE_USERNAME === !env.EMPLOYEE_PASSWORD, {
    message: "EMPLOYEE_USERNAME and EMPLOYEE_PASSWORD must be set together",
  });

function readAccounts() {
  const definedVars = Object.fromEntries(
    Object.entries(process.env).filter(([, value]) => value !== ""),
  );
  const env = accountsSchema.parse(definedVars);
  const accounts: { role: Role; username: string; password: string }[] = [
    { role: Role.OWNER, username: env.OWNER_USERNAME, password: env.OWNER_PASSWORD },
  ];
  if (env.EMPLOYEE_USERNAME && env.EMPLOYEE_PASSWORD) {
    accounts.push({
      role: Role.EMPLOYEE,
      username: env.EMPLOYEE_USERNAME,
      password: env.EMPLOYEE_PASSWORD,
    });
  }
  return accounts;
}

async function main() {
  for (const { role, username, password } of readAccounts()) {
    const existing = await prisma.user.findUnique({ where: { username } });

    if (!existing) {
      await prisma.user.create({
        data: { username, role, passwordHash: await hashPassword(password) },
      });
      console.log(`sync-users: ${role} ${username} created`);
      continue;
    }

    const samePassword = await verifyPassword(password, existing.passwordHash);
    if (samePassword && existing.role === role) {
      console.log(`sync-users: ${role} ${username} unchanged`);
      continue;
    }

    await prisma.user.update({
      where: { id: existing.id },
      data: { role, ...(samePassword ? {} : { passwordHash: await hashPassword(password) }) },
    });
    console.log(`sync-users: ${role} ${username} updated`);
  }
}

main()
  .catch((error) => {
    console.error(error instanceof z.ZodError ? z.prettifyError(error) : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
