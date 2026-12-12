"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { submitObjective, type ObjectiveResult } from "@/app/actions";
import { AudioPlayer } from "./AudioPlayer";
import { SourceTag } from "./ui";

type PQ = { id: string; type: string; prompt: string; options?: string[]; wordLimit?: number };
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;

export function ObjectiveTest(props: {
  id: string; skill: "L" | "R"; instructions?: string; passage?: string[]; audioUrl?: string;
  questions: PQ[]; minutes: number; mockId?: string; nextHref?: string;
}) {
  const { id, skill, questions, mockId } = props;
  const [ans, setAns] = useState<Record<string, string>>({});
  const [flag, setFlag] = useState<Record<string, boolean>>({});
  const [res, setRes] = useState<ObjectiveResult | null>(null);
  const [left, setLeft] = useState(props.minutes * 60);
  const [ev, setEv] = useState<number | null>(null);
  const [pending, start] = useTransition();
  const t0 = useRef(Date.now());
  const pas = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (res) return;
    const iv = setInterval(() => setLeft((x) => x - 1), 1000);
    return () => clearInterval(iv);
  }, [res]);
  useEffect(() => {
    if (left === 0 && !res && mockId) submit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  const submit = () => start(async () => {
    const r = await submitObjective(id, ans, Math.round((Date.now() - t0.current) / 1000), mockId);
    setRes(r);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const highlight = () => {
    const s = window.getSelection();
    if (!s || s.isCollapsed || !pas.current?.contains(s.anchorNode)) return;
    const m = document.createElement("mark");
    try { s.getRangeAt(0).surroundContents(m); } catch { /* vùng chọn cắt ngang thẻ */ }
    s.removeAllRanges();
  };
  const r = (qid: string) => res?.items.find((i) => i.id === qid);
  const text = res ? res.reveal : props.passage;

  return (
    <>
      <div className="row between" style={{ marginBottom: 12 }}>
        <span className="note">{props.instructions}</span>
        {!res && <span className="timer" aria-live="off" style={{ color: left < 60 ? "var(--acc)" : undefined }}>{left >= 0 ? fmt(left) : `+${fmt(-left)}`}</span>}
      </div>
      {res && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="row between">
            <div><span className="big">{res.correct}/{res.total}</span> <span className="note">câu đúng · band quy đổi tham khảo</span> <b style={{ fontSize: 28 }}>{res.band.toFixed(1)}</b></div>
            <SourceTag source="auto" />
          </div>
          <p className="note">Band được quy đổi theo tỷ lệ đúng trên thang 40 câu, chỉ để tham khảo{res.total < 20 ? "; bài ngắn ít câu nên band dao động lớn" : ""}. <Link href={`/results/${res.attemptId}`}>Xem báo cáo</Link>{props.nextHref && <> · <Link href={props.nextHref}>Phần tiếp theo →</Link></>}</p>
        </div>
      )}
      <div className="split">
        <section className="card sticky">
          {skill === "L" && <AudioPlayer contentId={id} src={props.audioUrl} locked={!!mockId && !res} />}
          {skill === "R" && !res && <div className="row between" style={{ marginBottom: 8 }}><h2 style={{ margin: 0 }}>Passage</h2><button type="button" className="btn alt" onClick={highlight}>Tô sáng đoạn đã chọn</button></div>}
          {skill === "L" && <h3 style={{ marginTop: 14 }}>Transcript</h3>}
          {text ? (
            <div className="passage" ref={pas} lang="en">
              {text.map((p, i) => <p key={i} className={ev === i ? "ev" : ""} id={`p-${i}`}>{p}</p>)}
            </div>
          ) : <p className="note">Transcript mở sau khi bạn nộp bài.</p>}
        </section>
        <section className="card">
          <form onSubmit={(e) => { e.preventDefault(); submit(); }}>
            {questions.map((q, i) => {
              const it = r(q.id);
              return (
                <div key={q.id} className={`q ${it ? (it.ok ? "right" : "wrong") : ""}`} lang="en">
                  <div className="row between">
                    <b>{i + 1}. {q.prompt.replace("___", "______")}</b>
                    {!res && <label className="note"><input type="checkbox" checked={!!flag[q.id]} onChange={(e) => setFlag({ ...flag, [q.id]: e.target.checked })} /> Xem lại</label>}
                  </div>
                  {["tfng", "ynng"].includes(q.type) ? (
                    (q.type === "tfng" ? ["TRUE", "FALSE", "NOT GIVEN"] : ["YES", "NO", "NOT GIVEN"]).map((o) => (
                      <label className="o" key={o}><input type="radio" name={`q${q.id}`} value={o} disabled={!!res} onChange={() => setAns({ ...ans, [q.id]: o })} />{o}</label>
                    ))
                  ) : q.options ? (
                    q.options.map((o) => {
                      const val = o.split(".")[0].trim();
                      return <label className="o" key={o}><input type="radio" name={`q${q.id}`} value={val} disabled={!!res} onChange={() => setAns({ ...ans, [q.id]: val })} />{o}</label>;
                    })
                  ) : (
                    <input type="text" aria-label={`Câu ${i + 1}`} autoComplete="off" disabled={!!res} value={ans[q.id] ?? ""} onChange={(e) => setAns({ ...ans, [q.id]: e.target.value })} style={{ marginTop: 6 }} />
                  )}
                  {q.wordLimit && !res && <div className="note">Tối đa {q.wordLimit} từ</div>}
                  {it && (
                    <div className="exp" lang="vi">
                      <b className={it.ok ? "ok" : "bad"}>{it.ok ? "Đúng" : "Sai"}</b> · Đáp án: <b>{it.answer}</b>{!it.ok && it.given ? ` (bạn chọn: ${it.given})` : ""} · {it.explanation}
                      {it.evidence != null && <> · <a href={`#p-${it.evidence}`} onClick={() => setEv(it.evidence!)}>Xem bằng chứng</a></>}
                    </div>
                  )}
                </div>
              );
            })}
            {!res && <div className="row" style={{ marginTop: 12 }}><button className="btn" disabled={pending}>{pending ? "Đang chấm…" : "Nộp bài"}</button><span className="note">{Object.values(flag).filter(Boolean).length} câu đánh dấu xem lại</span></div>}
          </form>
        </section>
      </div>
    </>
  );
}
