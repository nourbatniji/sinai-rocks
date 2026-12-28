import { expect, test } from "vitest";
import { countWrong, forgetWrong, mustWait } from "./attempts";
import { hashPassword, isPassword } from "./password";

test("only the right password matches its fingerprint", async () => {
  const hash = await hashPassword("correct horse battery");
  expect(hash).not.toContain("correct");
  expect(await isPassword("correct horse battery", hash)).toBe(true);
  expect(await isPassword("correct horse batterY", hash)).toBe(false);
  expect(await isPassword("", hash)).toBe(false);
});

test("the same password gets a different fingerprint each time", async () => {
  expect(await hashPassword("same password")).not.toBe(await hashPassword("same password"));
});

test("a damaged fingerprint never matches", async () => {
  for (const hash of ["", ":", "abc", "abc:", "abc:12"]) expect(await isPassword("x", hash)).toBe(false);
});

test("five wrong passwords make that visitor wait 15 minutes, and nobody else", () => {
  const minute = 60_000;
  for (let i = 0; i < 4; i++) countWrong("a", 0);
  expect(mustWait("a", 0)).toBe(false);
  countWrong("a", 0);
  expect(mustWait("a", 14 * minute)).toBe(true);
  expect(mustWait("b", 0)).toBe(false);
  expect(mustWait("a", 16 * minute)).toBe(false);
});

test("a right password forgets the wrong ones", () => {
  for (let i = 0; i < 5; i++) countWrong("c", 0);
  forgetWrong("c");
  expect(mustWait("c", 0)).toBe(false);
});
