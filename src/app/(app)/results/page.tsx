import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { attempt, contentItem, score } from "@/db/schema";
import { requireUser, topErrors } from "@/lib/data";
import { fmtBand, SKILLS, SKILL_NAME } from "@/lib/ielts";
import { Head, Sk, SourceTag } from "@/components/ui";

export default async function Results() {
  const { user } = await requireUser();
  const [rows, scores, errs] = await Promise.all([
    db.select({ a: attempt, title: contentItem.title }).from(attempt).leftJoin(contentItem, eq(contentItem.id, attempt.contentId)).where(eq(attempt.userId, user.id)).orderBy(desc(attempt.submittedAt)).limit(60),
    db.select().from(score).where(eq(score.userId, user.id)).orderBy(score.createdAt),
    topErrors(user.id, 15),
  ]);
  // tiến bộ: band trung bình mỗi tuần theo kỹ năng (8 tuần gần nhất có dữ liệu)
  const weekKey = (d: Date) => { const t = new Date(d); t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7)); return t.toISOString().slice(0, 10); };
  const weeks = [...new Set(scores.map((s) => weekKey(s.createdAt)))].slice(-8);
  const avg = (k: string, w: string) => { const b = scores.filter((s) => s.skill === k && weekKey(s.createdAt) === w).map((s) => s.band); return b.length ? b.reduce((x, y) => x + y, 0) / b.length : null; };
  return (
    <>
      <Head title="Báo cáo kết quả" sub="Lịch sử bài làm, tiến bộ theo tuần và sổ lỗi lặp lại" />
      {weeks.length > 0 && (
        <section className="card scroll" style={{ marginBottom: 16 }}>
          <h2>Band trung bình theo tuần</h2>
          <table><thead><tr><th>Kỹ năng</th>{weeks.map((w) => <th key={w}>Tuần từ {w.slice(8, 10)}/{w.slice(5, 7)}</th>)}</tr></thead>
            <tbody>{SKILLS.map((k) => <tr key={k}><td><Sk k={k} /></td>{weeks.map((w) => { const v = avg(k, w); return <td key={w}>{v === null ? <span className="note">—</span> : <div><b>{fmtBand(v)}</b><div className="bar" style={{ height: 6, marginTop: 4 }}><i style={{ width: `${(v / 9) * 100}%` }} /></div></div>}</td>; })}</tr>)}</tbody></table>
          <p className="note">Trung bình mọi nguồn điểm trong tuần (tự động, AI ước tính, tự chấm, giáo viên).</p>
        </section>
      )}
      <div className="grid g2">
        <section className="card scroll">
          <h2>Lịch sử bài làm</h2>
          {rows.length ? <table className="stack"><thead><tr><th>Ngày</th><th>Bài</th><th>Band</th><th>Nguồn</th></tr></thead>
            <tbody>{rows.map(({ a, title }) => {
              const ss = scores.filter((s) => s.attemptId === a.id);
              const sc = ss.find((s) => s.source === "teacher") ?? ss.at(-1);
              return <tr key={a.id}><td data-l="Ngày">{a.submittedAt.toLocaleDateString("vi-VN")}</td><td data-l="Bài"><Sk k={a.skill} /> <Link href={`/results/${a.id}`}>{title ?? a.contentId}</Link>{a.mode === "mock" ? <span className="note"> · thi thử</span> : null}</td><td data-l="Band">{sc ? <b>{fmtBand(sc.band)}</b> : <span className="pend">Chưa chấm</span>}</td><td data-l="Nguồn">{sc && <SourceTag source={sc.source} />}</td></tr>;
            })}</tbody></table> : <p className="note">Chưa có bài làm. <Link href="/plan">Bắt đầu từ lộ trình</Link>.</p>}
        </section>
        <section className="card">
          <h2>Sổ lỗi lặp lại</h2>
          {errs.length ? <table className="stack"><thead><tr><th>Lỗi</th><th>Số lần</th><th>Ví dụ gần nhất</th></tr></thead>
            <tbody>{errs.map((e) => <tr key={e.tag}><td data-l="Lỗi">{e.label}</td><td data-l="Số lần">{e.count}</td><td data-l="Ví dụ" lang="en" className="note">{e.example?.slice(0, 90)}</td></tr>)}</tbody></table> : <p className="note">Chưa có lỗi được ghi lại.</p>}
          <p className="note">Dùng sổ lỗi trong ngày ôn tập cuối tuần. Kỹ năng có band thấp nhất sẽ được tăng thời lượng trong lộ trình.</p>
          <p className="note">Kỹ năng: {SKILLS.map((k) => SKILL_NAME[k]).join(", ")}.</p>
        </section>
      </div>
    </>
  );
}
