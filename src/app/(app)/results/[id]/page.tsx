import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { attempt, score } from "@/db/schema";
import { getContent, requireUser } from "@/lib/data";
import { fmtBand, gradeQuestion, QTYPE_LABEL, SKILL_NAME, SKILL_SLUG, type ListeningBody, type ReadingBody } from "@/lib/ielts";
import type { SpeakingAI, WritingAI } from "@/lib/ai";
import { Head, SourceTag } from "@/components/ui";

const CRIT: Record<string, string> = { TR: "Task Achievement / Response", CC: "Coherence & Cohesion", LR: "Lexical Resource", GRA: "Grammatical Range & Accuracy", FC: "Fluency & Coherence", P: "Pronunciation" };

export default async function Report({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const { user, teacher } = await requireUser();
  const [a] = await db.select().from(attempt).where(eq(attempt.id, id));
  if (!a || (a.userId !== user.id && !teacher)) notFound();
  const c = await getContent(a.contentId);
  const scores = await db.select().from(score).where(eq(score.attemptId, id)).orderBy(desc(score.createdAt));
  const main = scores.find((s) => s.source === "teacher") ?? scores[0];
  const qs = c && (c.skill === "L" || c.skill === "R") ? (c.body as ReadingBody & ListeningBody).questions : [];
  const answers = (a.answers ?? {}) as Record<string, string>;
  const wrongTypes = [...new Set(qs.filter((q) => !gradeQuestion(q, answers[q.id] ?? "")).map((q) => QTYPE_LABEL[q.type] ?? q.type))];
  const fb = main?.feedback as (WritingAI & SpeakingAI & { comment?: string }) | null;
  const crit = main?.criteria ?? null;
  const strengths: string[] = [], improve: string[] = [];
  if (crit) for (const [k, v] of Object.entries(crit)) (v >= (main!.band) ? strengths : improve).push(`${CRIT[k] ?? k}: ${v.toFixed(1)}`);
  if (main?.rawTotal) { strengths.push(`${main.rawCorrect}/${main.rawTotal} câu đúng`); if (wrongTypes.length) improve.push(`Dạng câu sai: ${wrongTypes.join(", ")}`); }
  return (
    <>
      <Head title={`Báo cáo · ${c?.title ?? a.contentId}`} sub={`${SKILL_NAME[a.skill]} · nộp ${a.submittedAt.toLocaleString("vi-VN")} · ${Math.round(a.timeSpentSec / 60)} phút`} right={<Link href="/results">← Báo cáo</Link>} />
      <div className="grid g2" style={{ marginBottom: 16 }}>
        <section className="card">
          <div className="row between"><div><div className="note">Band ước tính</div><div className="big">{fmtBand(main?.band)}</div></div>{main && <SourceTag source={main.source} />}</div>
          {main?.source === "ai_estimate" && <p className="disclaim">AI ước tính, chỉ mang tính tham khảo, không phải điểm giám khảo chính thức.</p>}
          {main?.source === "auto" && <p className="note">Quy đổi từ tỷ lệ câu đúng theo bảng tham khảo.</p>}
          {crit && <div className="crit" style={{ marginTop: 10 }}>{Object.entries(crit).map(([k, v]) => <Fragment key={k}><span>{CRIT[k] ?? k}</span><b>{v.toFixed(1)}</b></Fragment>)}</div>}
          {scores.length > 1 && <p className="note">Các lần chấm khác: {scores.filter((s) => s !== main).map((s) => `${fmtBand(s.band)} (${s.source === "ai_estimate" ? "AI" : s.source === "self" ? "tự chấm" : s.source === "teacher" ? "giáo viên" : "tự động"})`).join(", ")}</p>}
          {!main && <p className="pend">Bài chưa được chấm. Giáo viên có thể chấm trong mục Chấm bài.</p>}
        </section>
        <section className="card">
          <h2>Điểm mạnh</h2>{strengths.length ? <ul style={{ marginTop: 0 }}>{strengths.map((s) => <li key={s}>{s}</li>)}</ul> : <p className="note">Chưa đủ dữ liệu.</p>}
          <h2>Cần cải thiện</h2>{improve.length ? <ul style={{ marginTop: 0 }}>{improve.map((s) => <li key={s}>{s}</li>)}</ul> : <p className="note">Không có tiêu chí nào thấp hơn mức chung.</p>}
          <h2>Bài học tiếp theo</h2>
          {fb?.next_lessons?.length ? <ul style={{ marginTop: 0 }}>{fb.next_lessons.map((l) => <li key={l}>{l}</li>)}</ul> : <p style={{ marginTop: 0 }}><Link href={`/skills/${SKILL_SLUG[a.skill]}`}>Xem bài giảng {SKILL_NAME[a.skill]}</Link></p>}
          {fb?.comment && <><h2>Nhận xét giáo viên</h2><p>{fb.comment}</p></>}
        </section>
      </div>
      {qs.length > 0 && (
        <section className="card scroll" style={{ marginBottom: 16 }}>
          <h2>Lỗi cụ thể</h2>
          <table className="stack"><thead><tr><th>Câu</th><th>Bạn trả lời</th><th>Đáp án</th><th>Giải thích</th></tr></thead>
            <tbody>{qs.map((q, i) => { const g = answers[q.id] ?? ""; const ok = gradeQuestion(q, g); return <tr key={q.id}><td data-l="Câu">{i + 1}. <span lang="en">{q.prompt}</span></td><td data-l="Bạn trả lời" className={ok ? "ok" : "bad"}>{g || "—"}</td><td data-l="Đáp án">{q.accepted.join(" / ")}</td><td data-l="Giải thích">{q.explanation}</td></tr>; })}</tbody></table>
          
        </section>
      )}
      {a.text && (
        <section className="card" style={{ marginBottom: 16 }}>
          <h2>{a.skill === "W" ? `Bài viết (${a.wordCount ?? 0} từ)` : "Transcript"}</h2>
          {fb?.revised_text ? <div className="cmp" lang="en"><div><b lang="vi">Bài gốc</b>{"\n"}{a.text}</div><div><b lang="vi">Bản gợi ý</b>{"\n"}{fb.revised_text}</div></div> : <p lang="en" style={{ whiteSpace: "pre-wrap" }}>{a.text}</p>}
          {a.audioUrl && <audio controls src={a.audioUrl} style={{ width: "100%", marginTop: 12 }} aria-label="Nghe lại bài nói" />}
        </section>
      )}
      {fb?.criteria && (
        <section className="card">
          <h2>Nhận xét theo tiêu chí</h2>
          {Object.entries(fb.criteria).map(([k, v]) => (
            <div className="q" key={k}><h3>{CRIT[k] ?? k} · {v.band.toFixed(1)}</h3><p style={{ margin: "0 0 4px" }}>{v.strengths}</p><p style={{ margin: "0 0 4px" }} className="bad">{v.improvements}</p>
              {v.issues.length > 0 && <ul style={{ margin: 0 }}>{v.issues.map((iss, i) => <li key={i}><q lang="en">{iss.quote}</q>: {iss.problem} → <span lang="en" className="ok">{iss.fix}</span></li>)}</ul>}</div>
          ))}
        </section>
      )}
    </>
  );
}
