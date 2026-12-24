"use client";

import { useState } from "react";

// The specification tables, one per tab. All are in the page; only the chosen one shows.
export function SpecTabs({
  tabs,
}: {
  tabs: { label: string; rows: [name: string, value: string][] }[];
}) {
  const [open, setOpen] = useState(0);

  return (
    <>
      <div className="tabs">
        {tabs.map((tab, i) => (
          <button
            key={tab.label}
            type="button"
            className={i === open ? "on" : undefined}
            aria-pressed={i === open}
            onClick={() => setOpen(i)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, i) => (
        <table key={tab.label} hidden={i !== open}>
          <tbody>
            {tab.rows.map(([name, value]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </>
  );
}
