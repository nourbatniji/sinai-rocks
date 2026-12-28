import { describe, expect, it } from "vitest";
import { moveTo } from "./order";

type Row = { id: number; position: number };
const ROWS: Row[] = [
  { id: 1, position: 0 },
  { id: 2, position: 1 },
  { id: 3, position: 5 },
  { id: 4, position: 6 },
];

// Does what the dashboard's save does with the answer, and gives the new order.
function order(rows: Row[], id: number | null, place: number) {
  const target = moveTo(rows, id, place);
  if (!target) return rows.map((row) => row.id);
  const moved = rows.map((row) =>
    target.makeRoom && row.position >= target.position ? { ...row, position: row.position + 1 } : row,
  );
  const item = { id: id ?? 99, position: target.position };
  return [...moved.filter((row) => row.id !== item.id), item]
    .sort((a, b) => a.position - b.position)
    .map((row) => row.id);
}

describe("moveTo", () => {
  it("moves an item up, down, to the start and to the end", () => {
    expect(order(ROWS, 3, 1)).toEqual([3, 1, 2, 4]);
    expect(order(ROWS, 1, 3)).toEqual([2, 3, 1, 4]);
    expect(order(ROWS, 4, 2)).toEqual([1, 4, 2, 3]);
    expect(order(ROWS, 1, 4)).toEqual([2, 3, 4, 1]);
    expect(order(ROWS, 2, 1000)).toEqual([1, 3, 4, 2]);
  });

  it("changes nothing for an item that is already there", () => {
    for (const [i, row] of ROWS.entries()) expect(moveTo(ROWS, row.id, i + 1)).toBeNull();
  });

  it("puts a new item where it should be", () => {
    expect(order(ROWS, null, 2)).toEqual([1, 99, 2, 3, 4]);
    expect(order(ROWS, null, 1000)).toEqual([1, 2, 3, 4, 99]);
    expect(order([], null, 1)).toEqual([99]);
  });
});
