import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq, inArray, or } from "drizzle-orm";
import { db } from "@/db";
import { attempt, contentItem, score, user } from "@/db/schema";
import { teacherScore } from "@/app/actions";
import { requireUser } from "@/lib/data";
import { fmtBand } from "@/lib/ielts";
import { Head, Sk, SourceTag } from "@/components/ui";

export default async function Grading() {
  const { teacher } = await requireUser();
  if (!teacher) notFound();
  const atts = await db.select({ a: attempt, title: contentItem.title, name: user.name, email: user.email }).from(attempt)
    .leftJoin(contentItem, eq(contentItem.id, attempt.contentId)).leftJoin(user, eq(user.id, attempt.userId))
    .where(or(eq(attempt.skill, "W"), eq(attempt.skill, "S"))).orderBy(desc(attempt.submittedAt)).limit(40);
  const ss = atts.length ? await db.select().from(score).where(inArray(score.attemptId, atts.map((x) => x.a.id))) : [];
  const queue = atts.filter((x) => !ss.some((s) => s.attemptId === x.a.id && s.source === "teacher"));
  return (
    <>
      <Head title="Chấm bài Writing và Speaking" sub={`${queue.length} bài chưa có điểm giáo viên. Điểm giáo viên được ưu tiên hiển thị cho người học.`} />
      <div className="grid">
        {queue.map(({ a, title, name, email }) => {
          const keys = a.skill === "W" ? ["TR", "CC", "LR", "GRA"] : ["FC", "LR", "GRA", "P"];
          const other = ss.filter((s) => s.attemptId === a.id);
          return (
            <form key={a.id} action={teacherScore} className="card">
              <input type="hidden" name="attemptId" value={a.id} />
              <div className="row between"><h3 style={{ margin: 0 }}><Sk k={a.skill} /> {title}</h3><span className="note">{name || email} · {a.submittedAt.toLocaleString("vi-VN")}</span></div>
              {other.length > 0 && <p className="note">Điểm hiện có: {other.map((s) => <span key={s.id}>{fmtBand(s.band)} <SourceTag source={s.source} /> </span>)}</p>}
              {a.text && <p lang="en" style={{ whiteSpace: "pre-wrap", background: "var(--bg)", padding: 12, borderRadius: 10, maxHeight: 260, overflow: "auto" }}>{a.text}</p>}
              {a.audioUrl && <audio controls src={a.audioUrl} style={{ width: "100%" }} />}
              <div className="row">
                {keys.map((k) => <div className="field" key={k}><label htmlFor={`${k}-${a.id}`}>{k}</label><input type="number" id={`${k}-${a.id}`} name={k} min={0} max={9} step={0.5} required style={{ width: 90 }} /></div>)}
              </div>
              <div className="field" style={{ marginTop: 8 }}><label htmlFor={`c-${a.id}`}>Nhận xét</label><input type="text" id={`c-${a.id}`} name="comment" /></div>
              <div className="row" style={{ marginTop: 10 }}><button className="btn">Lưu điểm giáo viên</button><Link href={`/results/${a.id}`}>Xem báo cáo</Link></div>
            </form>
          );
        })}
        {queue.length === 0 && <p className="note">Không còn bài nào chờ chấm.</p>}
      </div>
    </>
  );
}
