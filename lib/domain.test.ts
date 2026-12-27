import { expect, test } from "vitest";
import { toStoneType } from "./domain";

test("toStoneType reads the database's text, and counts anything unknown as marble", () => {
  expect(toStoneType("granite")).toBe("granite");
  expect(toStoneType("marble")).toBe("marble");
  expect(toStoneType("limestone")).toBe("marble");
});
