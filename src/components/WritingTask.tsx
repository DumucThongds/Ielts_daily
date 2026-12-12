"use client";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { saveDraft, saveSelfScore, submitWriting, type AiOutcome } from "@/app/actions";
import type { WritingAI } from "@/lib/ai";
import { countWords, overallBand } from "@/lib/ielts";
import { WRITING_RUBRIC } from "@/lib/rubric";
import { RubricForm } from "./Rubric";
import { SourceTag } from "./ui";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
const NAMES: Record<string, string> = { TR: "Task Achievement / Response", CC: "Coherence & Cohesion", LR: "Lexical Resource", GRA: "Grammatical Range & Accuracy" };

export function WritingTask({ id, task, prompt, data, minWords, minutes, initial, mockId, aiOn, nextHref }: {
  id: string; task: number; prompt: string; data?: string[]; minWords: number; minutes: number; initial: string; mockId?: string; aiOn: boolean; nextHref?: string;
}) {
  const [text, setText] = useState(initial);
  const [saved, setSaved] = useState(initial ? "Đã khôi phục bản nháp" : "Bản nháp tự lưu");
  const [left, setLeft] = useState<number | null>(mockId ? minutes * 60 : null);
  const [out, setOut] = useState<AiOutcome | null>(null);
  const [busy, setBusy] = useState(false);
  const [selfBand, setSelfBand] = useState<number | null>(null);
  const t0 = useRef(Date.now());
  const deb = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wc = countWords(text);

  useEffect(() => {
    if (left === null || out) return;
    const iv = setInterval(() => setLeft((x) => (x ?? 0) - 1), 1000);
    return () => clearInterval(iv);
  }, [left === null, out]); // eslint-disable-line react-hooks/exhaustive-deps

  const change = (v: string) => {
    setText(v);
    try { localStorage.setItem(`draft-${id}`, v); } catch {}
    clearTimeout(deb.current);
    deb.current = setTimeout(async () => { await saveDraft(id, v); setSaved("Đã lưu nháp lúc " + new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })); }, 1500);
  };
  const submit = async () => {
    if (wc < 30) { setSaved("Bài quá ngắn để chấm."); return; }
    setBusy(true);
    clearTimeout(deb.current);
    const r = await submitWriting(id, text, Math.round((Date.now() - t0.current) / 1000), mockId);
    try { localStorage.removeItem(`draft-${id}`); } catch {}
    setOut(r); setBusy(false);
  };
  const ai = out?.mode === "ai" ? (out.feedback as WritingAI) : null;

  return (
    <>
      <div className="card" style={{ marginBottom: 16 }} lang="en">
        <b>{prompt}</b>
        {data && <div className="scroll" style={{ marginTop: 10 }}><table><tbody>{data.map((row, i) => <tr key={i}>{row.split("|").map((c, j) => i === 0 ? <th key={j}>{c.trim()}</th> : <td key={j}>{c.trim()}</td>)}</tr>)}</tbody></table></div>}
        <p className="note" lang="vi" style={{ marginBottom: 0 }}>Viết ít nhất {minWords} từ trong khoảng {minutes} phút.</p>
      </div>
      {!out && (
        <section className="card">
          <div className="row between" style={{ marginBottom: 10 }}>
            <span className="timer" style={{ color: left !== null && left < 120 ? "var(--acc)" : undefined }}>{left === null ? fmt(minutes * 60) : left >= 0 ? fmt(left) : `+${fmt(-left)}`}</span>
            {left === null && <button className="btn alt" onClick={() => setLeft(minutes * 60)}>Bắt đầu tính giờ</button>}
          </div>
          <textarea aria-label="Bài viết của bạn" lang="en" spellCheck={false} value={text} onChange={(e) => change(e.target.value)} placeholder="Start writing here…" />
          <div className="row between" style={{ marginTop: 10 }}>
            <span><b style={{ color: wc < minWords ? "var(--acc)" : "var(--ok)" }}>{wc}</b> / {minWords} từ · <span className="note">{saved}</span></span>
            <button className="btn" disabled={busy} onClick={submit}>{busy ? (aiOn ? "AI đang chấm, khoảng 30–60 giây…" : "Đang nộp…") : "Nộp bài"}</button>
          </div>
          <p className="note">{aiOn ? "Sau khi nộp, AI chấm ước tính theo 4 tiêu chí. Điểm chỉ mang tính tham khảo." : "AI chưa được bật. Sau khi nộp, bạn tự chấm theo rubric 4 tiêu chí."}</p>
        </section>
      )}
      {out && (
        <section className="card">
          <div className="row between"><h2 style={{ margin: 0 }}>Kết quả</h2>{ai ? <SourceTag source="ai_estimate" /> : selfBand !== null && <SourceTag source="self" />}</div>
          {out.error && <p className="alert">{out.error}</p>}
          {ai && (
            <>
              <p className="disclaim">Điểm do AI ước tính, chỉ mang tính tham khảo, không phải điểm giám khảo chính thức.</p>
              <div className="grid g2" style={{ marginTop: 12 }}>
                <div><div className="note">Band Writing ước tính</div><div className="big">{out.band?.toFixed(1)}</div></div>
                <div className="crit">{(["TR", "CC", "LR", "GRA"] as const).map((k) => <Fragment key={k}><span>{NAMES[k]}</span><b>{ai.criteria[k].band.toFixed(1)}</b></Fragment>)}</div>
              </div>
              {(["TR", "CC", "LR", "GRA"] as const).map((k) => (
                <div key={k} className="q">
                  <h3>{NAMES[k]} · {ai.criteria[k].band.toFixed(1)}</h3>
                  <p style={{ margin: "0 0 6px" }}><b className="ok">Điểm mạnh:</b> {ai.criteria[k].strengths}</p>
                  <p style={{ margin: "0 0 6px" }}><b className="bad">Cần cải thiện:</b> {ai.criteria[k].improvements}</p>
                  {ai.criteria[k].issues.length > 0 && <ul style={{ margin: 0 }}>{ai.criteria[k].issues.map((iss, i) => <li key={i}><q lang="en">{iss.quote}</q>: {iss.problem} → <span lang="en" className="ok">{iss.fix}</span></li>)}</ul>}
                </div>
              ))}
              <h3 style={{ marginTop: 16 }}>Bài gốc và bản gợi ý chỉnh sửa</h3>
              <div className="cmp" lang="en"><div><b lang="vi">Bài gốc</b>{"\n"}{text}</div><div><b lang="vi">Bản gợi ý</b>{"\n"}{ai.revised_text}</div></div>
              {ai.next_lessons.length > 0 && <><h3 style={{ marginTop: 16 }}>Bài học tiếp theo</h3><ul>{ai.next_lessons.map((l, i) => <li key={i}>{l}</li>)}</ul></>}
            </>
          )}
          {!ai && selfBand === null && (
            <>
              <p>Đọc lại bài của bạn và chọn mức phù hợp nhất cho từng tiêu chí. Giáo viên có thể chấm lại sau.</p>
              <div className="cmp" style={{ gridTemplateColumns: "1fr", marginBottom: 12 }} lang="en"><div>{text}</div></div>
              <RubricForm rubric={WRITING_RUBRIC} onSubmit={async (v) => { await saveSelfScore(out.attemptId, v); setSelfBand(overallBand(Object.values(v))); }} />
            </>
          )}
          {selfBand !== null && <p>Band tự chấm: <b style={{ fontSize: 24 }}>{selfBand.toFixed(1)}</b></p>}
          <p className="row"><Link href={`/results/${out.attemptId}`}>Xem báo cáo</Link>{nextHref && <Link href={nextHref}>Phần tiếp theo →</Link>}</p>
        </section>
      )}
    </>
  );
}
