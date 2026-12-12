"use client";
import { useRef, useState, useTransition } from "react";
import { saveNote, toggleDay } from "@/app/actions";

export function DayDone({ week, day, done }: { week: number; day: number; done: boolean }) {
  const [p, start] = useTransition();
  return <button className="btn" disabled={p} onClick={() => start(() => toggleDay(week, day, !done))}>{done ? "Bỏ đánh dấu hoàn thành" : "Đánh dấu hoàn thành ngày"}</button>;
}
export function DayNote({ week, day, note }: { week: number; day: number; note: string }) {
  const [msg, setMsg] = useState("");
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  return (
    <>
      <label htmlFor="note" className="note">Ghi chú của bạn ({msg || "tự lưu"})</label>
      <textarea id="note" style={{ minHeight: 120 }} defaultValue={note} placeholder="Hôm nay mình học được…"
        onChange={(e) => { const v = e.target.value; clearTimeout(t.current); t.current = setTimeout(async () => { await saveNote(week, day, v); setMsg("đã lưu"); }, 800); }} />
    </>
  );
}
