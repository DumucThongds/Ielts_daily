"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { saveSpeakingScore, submitSpeaking, type AiOutcome } from "@/app/actions";
import type { SpeakingAI } from "@/lib/ai";
import { overallBand } from "@/lib/ielts";
import { SPEAKING_RUBRIC } from "@/lib/rubric";
import { RubricForm } from "./Rubric";
import { SourceTag } from "./ui";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
type SR = { lang: string; continuous: boolean; interimResults: boolean; start(): void; stop(): void; onresult: ((e: { resultIndex: number; results: { isFinal: boolean; 0: { transcript: string } }[] & { length: number } }) => void) | null; onend: (() => void) | null };

export function SpeakingTask({ id, part, questions, cue, prepSec, speakSec, mockId, aiOn, blobOn, nextHref }: {
  id: string; part: number; questions: string[]; cue?: { topic: string; bullets: string[]; explain: string };
  prepSec: number; speakSec: number; mockId?: string; aiOn: boolean; blobOn: boolean; nextHref?: string;
}) {
  const total = part === 2 ? speakSec : speakSec * Math.max(1, questions.length);
  const [phase, setPhase] = useState<"idle" | "prep" | "rec" | "done">("idle");
  const [left, setLeft] = useState(prepSec);
  const [audio, setAudio] = useState<{ url: string; blob: Blob } | null>(null);
  const [transcript, setTranscript] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<AiOutcome | null>(null);
  const [final, setFinal] = useState<number | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const sr = useRef<SR | null>(null);
  const t0 = useRef(Date.now());
  const [srOk, setSrOk] = useState(false);
  useEffect(() => { setSrOk(!!((window as unknown as Record<string, unknown>).SpeechRecognition || (window as unknown as Record<string, unknown>).webkitSpeechRecognition)); }, []);

  useEffect(() => {
    if (phase !== "prep" && phase !== "rec") return;
    const iv = setInterval(() => setLeft((x) => x - 1), 1000);
    return () => clearInterval(iv);
  }, [phase]);
  useEffect(() => {
    if (left > 0) return;
    if (phase === "prep") startRec();
    else if (phase === "rec") stopRec();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  async function startRec() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find((m) => MediaRecorder.isTypeSupported?.(m)) ?? "";
      const mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      const chunks: Blob[] = [];
      mr.ondataavailable = (e) => chunks.push(e.data);
      mr.onstop = () => { const b = new Blob(chunks, { type: mr.mimeType || "audio/webm" }); setAudio({ url: URL.createObjectURL(b), blob: b }); stream.getTracks().forEach((t) => t.stop()); };
      mr.start();
      rec.current = mr;
      const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
      const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
      if (Ctor) {
        const r = new Ctor();
        r.lang = "en-US"; r.continuous = true; r.interimResults = false;
        r.onresult = (e) => { let s = ""; for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) s += e.results[i][0].transcript + " "; if (s) setTranscript((t) => (t + " " + s).trim()); };
        r.onend = () => { if (rec.current?.state === "recording") try { r.start(); } catch {} };
        r.start(); sr.current = r;
      }
      setLeft(total); setPhase("rec"); setMsg("");
    } catch {
      setPhase("idle");
      setMsg("Không mở được micro. Hãy cho phép trình duyệt dùng micro, hoặc tải file ghi âm lên.");
    }
  }
  function stopRec() {
    if (rec.current?.state === "recording") rec.current.stop();
    const r = sr.current; sr.current = null; try { r?.stop(); } catch {}
    setPhase("done");
  }
  const begin = () => { t0.current = Date.now(); setTranscript(""); setAudio(null); if (prepSec > 0) { setLeft(prepSec); setPhase("prep"); } else startRec(); };

  async function submit() {
    setBusy(true); setMsg("");
    let url: string | null = null;
    if (audio && blobOn) {
      try {
        const ext = audio.blob.type.includes("mp4") ? "m4a" : audio.blob.type.includes("mpeg") ? "mp3" : audio.blob.type.includes("wav") ? "wav" : "webm";
        const b = await upload(`speaking/${id}-${Date.now()}.${ext}`, audio.blob, { access: "public", handleUploadUrl: "/api/upload" });
        url = b.url;
      } catch { setMsg("Không lưu được file ghi âm lên server, bài vẫn được nộp."); }
    }
    const r = await submitSpeaking(id, transcript, url, Math.round((Date.now() - t0.current) / 1000), mockId);
    setOut(r); setBusy(false);
  }
  const ai = out?.mode === "ai" ? (out.feedback as SpeakingAI) : null;

  return (
    <div className="split">
      <section className="card">
        {cue ? (
          <div className="cue" lang="en"><b>{cue.topic}</b><p style={{ margin: "6px 0 0" }}>You should say:</p><ul>{cue.bullets.map((b) => <li key={b}>{b}</li>)}</ul><p style={{ margin: "6px 0 0" }}>{cue.explain}</p></div>
        ) : (
          <div className="cue" lang="en"><b>Part {part}</b><ol style={{ margin: "6px 0 0", paddingLeft: 20 }}>{questions.map((q) => <li key={q}>{q}</li>)}</ol></div>
        )}
        <div className="row" style={{ marginTop: 16, gap: 24 }}>
          {prepSec > 0 && <div><div className="note">Chuẩn bị</div><div className="timer">{fmt(phase === "prep" ? left : prepSec)}</div></div>}
          <div><div className="note">Trả lời</div><div className="timer" style={{ color: phase === "rec" ? "var(--acc)" : undefined }}>{fmt(phase === "rec" ? left : total)}</div></div>
        </div>
        <p className="note">{part === 2 ? "1 phút chuẩn bị (ghi chú từ khóa), sau đó nói tối đa 2 phút." : `Trả lời lần lượt từng câu, mỗi câu khoảng ${speakSec} giây.`}</p>
        {!out && (
          <div className="row" style={{ marginTop: 8 }}>
            {phase === "rec" ? <button className="rec on" onClick={stopRec} aria-label="Dừng ghi âm">Dừng</button>
              : <button className="rec" onClick={begin} disabled={phase === "prep"} aria-label="Bắt đầu">{phase === "prep" ? "Chuẩn bị" : phase === "done" ? "Ghi lại" : "Bắt đầu"}</button>}
            {phase === "prep" && <button className="btn alt" onClick={startRec}>Bỏ qua chuẩn bị, nói ngay</button>}
            <label className="btn alt" htmlFor={`up-${id}`}>Tải file ghi âm lên</label>
            <input id={`up-${id}`} type="file" accept="audio/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) { setAudio({ url: URL.createObjectURL(f), blob: f }); setPhase("done"); } }} />
          </div>
        )}
        {audio && <audio controls src={audio.url} style={{ width: "100%", marginTop: 14 }} aria-label="Nghe lại bài nói" />}
        {msg && <p className="alert">{msg}</p>}
      </section>
      <section className="card">
        {!out ? (
          <>
            <h2>Transcript</h2>
            <p className="note">{srOk ? "Trình duyệt tự ghi lại lời bạn nói khi đang ghi âm. Bạn có thể sửa lại cho đúng." : "Trình duyệt này không tự chép lời. Hãy gõ lại nội dung bạn đã nói (hoặc dùng Chrome) nếu muốn AI chấm."}</p>
            <textarea lang="en" style={{ minHeight: 180 }} value={transcript} onChange={(e) => setTranscript(e.target.value)} placeholder="Your answer as text…" aria-label="Transcript bài nói" />
            <div className="row" style={{ marginTop: 10 }}>
              <button className="btn" disabled={busy || phase === "rec" || (!audio && !transcript.trim())} onClick={submit}>{busy ? "Đang nộp…" : "Nộp bài"}</button>
            </div>
            <p className="note">{aiOn ? "AI chấm ước tính Fluency, Lexical, Grammar từ transcript. Pronunciation luôn do bạn hoặc giáo viên chấm." : "AI chưa bật: bạn nghe lại và tự chấm 4 tiêu chí theo rubric."}</p>
          </>
        ) : (
          <>
            <div className="row between"><h2 style={{ margin: 0 }}>Chấm điểm</h2>{ai && <SourceTag source="ai_estimate" />}</div>
            {out.error && <p className="alert">{out.error}</p>}
            {ai && (
              <>
                <p className="disclaim">Điểm AI ước tính dựa trên transcript, chỉ mang tính tham khảo.</p>
                {(["FC", "LR", "GRA"] as const).map((k) => (
                  <div className="q" key={k}>
                    <h3>{SPEAKING_RUBRIC.find((r) => r.key === k)!.name} · {ai.criteria[k].band.toFixed(1)}</h3>
                    <p style={{ margin: "0 0 4px" }}><b className="ok">Điểm mạnh:</b> {ai.criteria[k].strengths}</p>
                    <p style={{ margin: "0 0 4px" }}><b className="bad">Cần cải thiện:</b> {ai.criteria[k].improvements}</p>
                    {ai.criteria[k].issues.length > 0 && <ul style={{ margin: 0 }}>{ai.criteria[k].issues.map((iss, i) => <li key={i}><q lang="en">{iss.quote}</q>: {iss.problem} → <span lang="en" className="ok">{iss.fix}</span></li>)}</ul>}
                  </div>
                ))}
                <h3 style={{ marginTop: 12 }}>Câu trả lời gợi ý</h3>
                <p lang="en" style={{ whiteSpace: "pre-wrap" }}>{ai.improved_answer}</p>
              </>
            )}
            {final === null ? (
              <>
                <h3>{ai ? "Tự chấm Pronunciation sau khi nghe lại" : "Tự chấm theo rubric"}</h3>
                <RubricForm rubric={SPEAKING_RUBRIC} only={ai ? ["P"] : undefined} label="Lưu điểm"
                  onSubmit={async (v) => {
                    const crit = ai ? { FC: ai.criteria.FC.band, LR: ai.criteria.LR.band, GRA: ai.criteria.GRA.band, P: v.P } : v;
                    await saveSpeakingScore(out.attemptId, crit, ai);
                    setFinal(overallBand(Object.values(crit)));
                  }} />
              </>
            ) : <p>Band Speaking: <b style={{ fontSize: 24 }}>{final.toFixed(1)}</b> {ai ? "(AI ước tính + tự chấm phát âm)" : "(tự chấm)"}</p>}
            <p className="row"><Link href={`/results/${out.attemptId}`}>Xem báo cáo</Link>{nextHref && <Link href={nextHref}>Phần tiếp theo →</Link>}</p>
          </>
        )}
      </section>
    </div>
  );
}
