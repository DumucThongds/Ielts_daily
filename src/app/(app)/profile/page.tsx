import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { attempt, contentItem } from "@/db/schema";
import { saveProfile } from "@/app/actions";
import { activityStats, latestBands, requireUser } from "@/lib/data";
import { fmtBand, SKILLS, SKILL_NAME } from "@/lib/ielts";
import { currentDay } from "@/lib/plan";
import { Head, Sk, SourceTag } from "@/components/ui";

export default async function Profile() {
  const { user, profile } = await requireUser();
  const p = profile!;
  const [bands, act, hist] = await Promise.all([
    latestBands(user.id), activityStats(user.id),
    db.select({ a: attempt, title: contentItem.title }).from(attempt).leftJoin(contentItem, eq(contentItem.id, attempt.contentId)).where(eq(attempt.userId, user.id)).orderBy(desc(attempt.submittedAt)).limit(10),
  ]);
  const cur = currentDay(p.planStart);
  return (
    <>
      <Head title="Hồ sơ người học" sub={`${user.email} · bắt đầu lộ trình ${p.planStart.split("-").reverse().join("/")} · đang ở tuần ${cur.week}`} />
      <div className="grid g2">
        <form action={saveProfile} className="card grid">
          <h2 style={{ margin: 0 }}>Mục tiêu và lịch học</h2>
          <div className="field"><label htmlFor="startBand">Band đầu vào</label><input type="number" id="startBand" name="startBand" step="0.5" min="3" max="9" defaultValue={p.startBand} /></div>
          <div className="field"><label htmlFor="targetBand">Band mục tiêu (mục tiêu học tập)</label><input type="number" id="targetBand" name="targetBand" step="0.5" min="4" max="9" defaultValue={p.targetBand} /></div>
          <div className="field"><label htmlFor="examDate">Ngày thi dự kiến</label><input type="date" id="examDate" name="examDate" defaultValue={p.examDate ?? ""} /></div>
          <div className="field"><label htmlFor="minutesPerDay">Phút học mỗi ngày</label><select id="minutesPerDay" name="minutesPerDay" defaultValue={String(p.minutesPerDay)}><option value="60">60</option><option value="75">75</option><option value="90">90</option></select></div>
          <div className="field"><label htmlFor="reminderTime">Giờ học mong muốn</label><input type="time" id="reminderTime" name="reminderTime" defaultValue={p.reminderTime ?? ""} /></div>
          <label className="row"><input type="checkbox" name="autoRebalance" defaultChecked={p.autoRebalance} /> Tự động tăng thời lượng cho kỹ năng yếu (tối đa +30%)</label>
          <div><button className="btn">Lưu thay đổi</button></div>
        </form>
        <section className="card">
          <h2>Tiến bộ band ước tính</h2>
          {SKILLS.map((k) => {
            const b = bands[k]?.band;
            return (
              <div key={k} style={{ marginBottom: 12 }}>
                <div className="row between"><span>{SKILL_NAME[k]}</span><span><b>{fmtBand(b)}</b> / {p.targetBand.toFixed(1)} {bands[k] && <SourceTag source={bands[k]!.source} />}</span></div>
                <div className="bar"><i style={{ width: `${b ? Math.min(100, ((b - 3) / (p.targetBand - 3)) * 100) : 0}%` }} /></div>
              </div>
            );
          })}
          <p className="note">Thanh tính từ band 3.0 đến mục tiêu. Tổng thời gian đã học: {(act.total / 60).toFixed(1)} giờ · streak {act.streak} ngày.</p>
        </section>
      </div>
      <section className="card scroll" style={{ marginTop: 16 }}>
        <h2>Lịch sử bài làm gần đây</h2>
        {hist.length ? <table className="stack"><thead><tr><th>Ngày</th><th>Bài</th><th>Thời gian</th></tr></thead><tbody>{hist.map(({ a, title }) => <tr key={a.id}><td data-l="Ngày">{a.submittedAt.toLocaleDateString("vi-VN")}</td><td data-l="Bài"><Sk k={a.skill} /> <Link href={`/results/${a.id}`}>{title ?? a.contentId}</Link></td><td data-l="Thời gian">{Math.round(a.timeSpentSec / 60)} phút</td></tr>)}</tbody></table> : <p className="note">Chưa có bài làm.</p>}
        <p><Link href="/results">Xem toàn bộ báo cáo</Link></p>
      </section>
    </>
  );
}
