"use client";

import { useState } from "react";

type Row = { id: string; place: number };
const empty: Row = { id: "", place: 0 };

export default function Puestos({
  players,
  selected = [],
}: {
  players: { id: string; name: string }[];
  selected?: Row[];
}) {
  const [rows, setRows] = useState<Row[]>(
    selected.length ? selected : [{ id: "", place: 1 }, empty, empty]
  );
  const change = (i: number, data: Partial<Row>) =>
    setRows(rows.map((r, j) => (j === i ? { ...r, ...data } : r)));

  return (
    <>
      {rows.map((row, i) => (
        <div key={i} className="flex">
          <select name="player" value={row.id} required className="rounded-lg border p-2"
            onChange={(e) => change(i, { id: e.target.value })}>
            <option value="" disabled>Elegir jugador</option>
            {players.map((p) => (
              <option key={p.id} value={p.id} disabled={p.id !== row.id && rows.some((r) => r.id === p.id)}>
                {p.name}
              </option>
            ))}
          </select>
          <select name="place" value={row.place || ""} required className="rounded-lg border p-2"
            onChange={(e) => change(i, { place: Number(e.target.value) })}>
            <option value="" disabled>Puesto</option>
            {rows.map((_, n) => (
              <option key={n} value={n + 1} disabled={n === 0 && rows.some((r, j) => j !== i && r.place === 1)}>{n + 1}.º</option>
            ))}
          </select>
        </div>
      ))}
      <div className="flex">
        {rows.length < 6 && (
          <button type="button" onClick={() => setRows([...rows, empty])}>+ Jugador</button>
        )}
        {rows.length > 3 && (
          <button type="button" onClick={() => setRows(rows.slice(0, -1))}>− Quitar último</button>
        )}
      </div>
    </>
  );
}