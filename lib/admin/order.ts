type Row = { id: number; position: number };

// Where to put an item so it becomes number "place" (from 1) in a list ordered by position.
// Returns null when it is already there. Otherwise: its new position, and whether the items
// from that position on must move one down to make room.
export function moveTo(rows: Row[], id: number | null, place: number) {
  const others = rows.filter((row) => row.id !== id);
  const index = Math.min(Math.max(place, 1), others.length + 1) - 1;
  if (id !== null && rows.findIndex((row) => row.id === id) === index) return null;

  const next = others[index];
  return next
    ? { position: next.position, makeRoom: true }
    : { position: (others.at(-1)?.position ?? -1) + 1, makeRoom: false };
}
