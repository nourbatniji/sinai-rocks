"use client";

import { useState } from "react";
import type { Texts } from "@/lib/admin/forms";
import { TranslatedField } from "./fields";

// Rows that can be added and removed: the finishes a stone can have together.
export function CombosField({ value }: { value: Texts[] }) {
  // Each row keeps its own key, so removing one does not mix up what was typed in the others.
  const [rows, setRows] = useState(() => value.map((texts, key) => ({ key, texts })));
  const add = () =>
    setRows([...rows, { key: Math.max(-1, ...rows.map((row) => row.key)) + 1, texts: {} }]);

  return (
    <fieldset className="admin-texts">
      <legend>Finish combinations</legend>
      <p className="admin-hint">
        Optional. Two finishes used together, such as “Acid + brushed”. An empty row is not saved.
      </p>
      <input type="hidden" name="combos.count" value={rows.length} />
      {rows.map((row, i) => (
        <div key={row.key} className="admin-row">
          <TranslatedField name={`combos.${i}`} label={`Combination ${i + 1}`} value={row.texts} />
          <button
            type="button"
            className="admin-link"
            onClick={() => setRows(rows.filter((other) => other.key !== row.key))}
          >
            Remove combination {i + 1}
          </button>
        </div>
      ))}
      <button type="button" className="admin-btn" onClick={add}>
        Add a combination
      </button>
    </fieldset>
  );
}
