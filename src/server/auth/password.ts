import "server-only";
import bcrypt from "bcryptjs";

export const BCRYPT_COST = 12;

let dummyPasswordHash: Promise<string> | undefined;

export function hashPassword(password: string) {
  return bcrypt.hash(password, BCRYPT_COST);
}

export function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}

export function getDummyPasswordHash() {
  dummyPasswordHash ??= hashPassword("dummy-password-for-timing");
  return dummyPasswordHash;
}
