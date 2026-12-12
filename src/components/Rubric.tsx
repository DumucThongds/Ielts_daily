"use client";
import { useState } from "react";

type R = { key: string; name: string; levels: Record<number, string> };

/** Chọn band cho từng tiêu chí theo rubric. `only` giới hạn các tiêu chí cần chấm. */
export function RubricForm({ rubric, only, onSubmit, label = "Lưu điểm tự chấm" }: { rubric: R[]; only?: string[]; onSubmit: (v: Record<string, number>) => Promise<void> | void; label?: string }) {
  const rows = rubric.filter((r) => !only || only.includes(r.key));
  const [v, setV] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const ready = rows.every((r) => v[r.key]);
  return (
    <div>
      {rows.map((r) => (
        <fieldset key={r.key} className="q" style={{ border: 0, margin: 0 }}>
          <legend><b>{r.name}</b></legend>
          <div className="row">
            {Object.entries(r.levels).map(([b, d]) => (
              <label key={b} className="o" style={{ flex: "1 1 220px", alignItems: "flex-start" }}>
                <input type="radio" name={`rb-${r.key}`} checked={v[r.key] === Number(b)} onChange={() => setV({ ...v, [r.key]: Number(b) })} />
                <span><b>{b}</b> {d}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="row" style={{ marginTop: 10 }}>
        <button type="button" className="btn" disabled={!ready || busy} onClick={async () => { setBusy(true); await onSubmit(v); setBusy(false); }}>{label}</button>
        {!ready && <span className="note">Chọn đủ {rows.length} tiêu chí.</span>}
      </div>
    </div>
  );
}
