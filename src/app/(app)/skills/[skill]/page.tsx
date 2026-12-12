import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { contentItem, score } from "@/db/schema";
import { ensureSeed, requireUser, topErrors } from "@/lib/data";
import { fmtBand, SKILL_NAME, SLUG_SKILL, QTYPE_LABEL } from "@/lib/ielts";
import { hrefFor } from "@/lib/pick";
import { Head, SourceTag } from "@/components/ui";

const INTRO: Record<string, string> = {
  L: "Bài giảng về dạng câu hỏi, kỹ thuật nghe và chính tả. Bài nghe có trình phát audio; transcript và đáp án chỉ mở sau khi nộp.",
  R: "Bài giảng và bài tập theo từng dạng câu hỏi, có tính giờ, tô sáng văn bản và chỉ vị trí bằng chứng sau khi nộp.",
  W: "Task 1 và Task 2 với đồng hồ, bộ đếm từ, tự lưu nháp. Chấm theo 4 tiêu chí bằng AI (ước tính) hoặc tự chấm theo rubric.",
  S: "Part 1, 2, 3 với thời gian chuẩn bị và trả lời. Ghi âm, nghe lại, tải file lên; chấm bằng AI (ước tính) hoặc tự chấm.",
};

export default async function SkillPage({ params }: { params: Promise<{ skill: string }> }) {
  const k = SLUG_SKILL[(await params).skill];
  if (!k) notFound();
  const { user } = await requireUser();
  await ensureSeed();
  const [items, scores, errs] = await Promise.all([
    db.select().from(contentItem).where(and(eq(contentItem.skill, k), eq(contentItem.licenseStatus, "allowed"))).orderBy(contentItem.kind, contentItem.difficulty),
    db.select().from(score).where(and(eq(score.userId, user.id), eq(score.skill, k))).orderBy(desc(score.createdAt)).limit(8),
    topErrors(user.id, 6, k),
  ]);
  const lessons = items.filter((i) => i.kind === "lesson"), practice = items.filter((i) => i.kind === "practice");
  return (
    <>
      <Head title={SKILL_NAME[k]} sub={INTRO[k]} />
      <div className="grid g2">
        <section className="card">
          <h2>Bài giảng</h2>
          {lessons.map((l) => <div className="task" key={l.id}><span className="t"><Link href={hrefFor(l)}>{l.title}</Link></span><span className="m">{l.estMinutes} ph</span></div>)}
          <h2 style={{ marginTop: 18 }}>Bài luyện</h2>
          {practice.map((l) => <div className="task" key={l.id}><span className="t"><Link href={hrefFor(l)}>{l.title}</Link><br /><span className="note">{QTYPE_LABEL[l.questionType] ?? l.questionType} · {l.topic} · độ khó {l.difficulty}/5</span></span><span className="m">{l.estMinutes} ph</span></div>)}
        </section>
        <section className="card">
          <h2>Điểm gần đây</h2>
          {scores.length ? <div className="scroll"><table><thead><tr><th>Ngày</th><th>Band</th><th>Nguồn</th></tr></thead><tbody>{scores.map((s) => <tr key={s.id}><td><Link href={`/results/${s.attemptId}`}>{s.createdAt.toLocaleDateString("vi-VN")}</Link></td><td><b>{fmtBand(s.band)}</b>{s.rawTotal ? <span className="note"> ({s.rawCorrect}/{s.rawTotal})</span> : null}</td><td><SourceTag source={s.source} /></td></tr>)}</tbody></table></div> : <p className="note">Chưa có bài làm.</p>}
          <h2 style={{ marginTop: 18 }}>Lỗi thường gặp</h2>
          {errs.length ? <ul style={{ margin: 0 }}>{errs.map((e) => <li key={e.tag}>{e.label}: {e.count} lần</li>)}</ul> : <p className="note">Chưa có lỗi được ghi lại.</p>}
        </section>
      </div>
    </>
  );
}
