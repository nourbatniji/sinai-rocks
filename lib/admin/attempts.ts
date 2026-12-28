// Slows down someone who guesses passwords: after 5 wrong ones, that address waits 15 minutes.
// Kept in memory, so it starts again when the server restarts and each server counts alone.
// The long password is the real protection.

const MAX_WRONG = 5;
const WAIT_MS = 15 * 60 * 1000;

const wrong = new Map<string, { count: number; until: number }>();

export function mustWait(visitor: string, now = Date.now()): boolean {
  const entry = wrong.get(visitor);
  return Boolean(entry && entry.until > now && entry.count >= MAX_WRONG);
}

export function countWrong(visitor: string, now = Date.now()) {
  for (const [key, entry] of wrong) if (entry.until <= now) wrong.delete(key);
  wrong.set(visitor, { count: (wrong.get(visitor)?.count ?? 0) + 1, until: now + WAIT_MS });
}

export function forgetWrong(visitor: string) {
  wrong.delete(visitor);
}
