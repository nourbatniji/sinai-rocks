import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify<string, string, number, Buffer>(scrypt);
const KEY_BYTES = 64;

// The password itself is never saved, only this one-way fingerprint of it: "salt:key".
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const key = await derive(password.normalize(), salt, KEY_BYTES);
  return `${salt}:${key.toString("hex")}`;
}

export async function isPassword(password: string, hash: string): Promise<boolean> {
  const [salt, saved] = hash.split(":");
  if (!salt || !saved) return false;
  const expected = Buffer.from(saved, "hex");
  if (expected.length !== KEY_BYTES) return false;
  return timingSafeEqual(await derive(password.normalize(), salt, KEY_BYTES), expected);
}
