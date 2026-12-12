import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { attempt, contentItem, score } from "@/db/schema";
import { getContent, requireUser } from "@/lib/data";
import { fmtBand, overallBand, SKILL_NAME, type MockBody } from "@/lib/ielts";
import { Head, Sk, SourceTag } from "@/components/ui";

export default async function MockPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user } = await requireUser();
  const m = await getContent(id);
  if (!m || m.kind !== "mock") notFound();
  const secs = (m.body as MockBody).sections;
  const items = await db.select().from(contentItem).where(inArray(contentItem.id, secs));
  const atts = await db.select().from(attempt).where(and(eq(attempt.userId, user.id), eq(attempt.mockId, id))).orderBy(desc(attempt.submittedAt));
  const scores = atts.length ? await db.select().from(score).where(inArray(score.attemptId, atts.map((a) => a.id))).orderBy(desc(score.createdAt)) : [];
  const rows = secs.map((sid) => {
    const c = items.find((i) => i.id === sid)!;
    const a = atts.find((x) => x.contentId === sid);
    const ss = a ? scores.filter((s) => s.attemptId === a.id) : [];
    const sc = ss.find((s) => s.source === "teacher") ?? ss[0];
    return { sid, c, a, sc };
  });
  const bySkill = new Map<string, number[]>();
  rows.forEach((r) => r.sc && bySkill.set(r.c.skill, [...(bySkill.get(r.c.skill) ?? []), r.sc.band]));
  const skillBands = [...bySkill.entries()].map(([k, b]) => [k, b.reduce((s, x) => s + x, 0) / b.length] as const);
  const allDone = rows.every((r) => r.sc);
  const firstTodo = rows.find((r) => !r.a);
  return (
    <>
      <Head title={m.title} sub={`${secs.length} phần · khoảng ${(m.body as MockBody).minutes} phút · làm lần lượt từng phần`} right={<Link href="/mock">← Thi thử</Link>} />
      {firstTodo && <p><Link className="btn" href={`/practice/${firstTodo.sid}?mock=${id}`}>{rows.some((r) => r.a) ? "Làm phần tiếp theo" : "Bắt đầu phần 1"}</Link></p>}
      <section className="card scroll" style={{ marginBottom: 16 }}>
        <table className="stack">
          <thead><tr><th>Phần</th><th>Bài</th><th>Thời gian</th><th>Kết quả</th></tr></thead>
          <tbody>{rows.map((r, i) => (
            <tr key={r.sid}>
              <td data-l="Phần">{i + 1}. <Sk k={r.c.skill} /></td>
              <td data-l="Bài">{r.a ? r.c.title : <Link href={`/practice/${r.sid}?mock=${id}`}>{r.c.title}</Link>}</td>
              <td data-l="Thời gian">{r.c.estMinutes} phút</td>
              <td data-l="Kết quả">{r.sc ? <><b>{fmtBand(r.sc.band)}</b> <SourceTag source={r.sc.source} /> <Link href={`/results/${r.a!.id}`}>Báo cáo</Link></> : r.a ? <Link href={`/results/${r.a.id}`}>Chờ chấm</Link> : <span className="note">Chưa làm</span>}</td>
            </tr>
          ))}</tbody>
        </table>
      </section>
      {skillBands.length > 0 && (
        <section className="card">
          <h2>Kết quả {allDone ? "bài thi" : "tạm thời"}</h2>
          <div className="grid g4">
            {skillBands.map(([k, b]) => <div key={k} className="band"><span className="note">{SKILL_NAME[k]}</span><b style={{ fontSize: 30 }}>{fmtBand(b)}</b></div>)}
            {allDone && <div className="band"><span className="note">Overall ước tính</span><b style={{ fontSize: 30 }}>{fmtBand(overallBand(skillBands.map(([, b]) => b)))}</b></div>}
          </div>
          <p className="note">Listening/Reading quy đổi theo bảng tham khảo; Writing/Speaking là AI ước tính, tự chấm hoặc giáo viên chấm. Không phải điểm thi chính thức.</p>
        </section>
      )}
    </>
  );
}
