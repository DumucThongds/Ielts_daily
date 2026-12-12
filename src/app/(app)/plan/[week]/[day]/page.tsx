import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { planProgress } from "@/db/schema";
import { latestBands, requireUser, topErrors } from "@/lib/data";
import { planDay, weightsFromBands, EVEN, phaseOf } from "@/lib/plan";
import { allowedMeta, hrefFor, pickFor } from "@/lib/pick";
import type { Skill } from "@/lib/ielts";
import { ItemCheck } from "@/components/ItemCheck";
import { DayDone, DayNote } from "@/components/DayControls";
import { Head, Sk } from "@/components/ui";

export default async function DayPage({ params }: { params: Promise<{ week: string; day: string }> }) {
  const { week: ws, day: ds } = await params;
  const week = Number(ws), day = Number(ds);
  if (!(week >= 1 && week <= 12 && day >= 1 && day <= 7)) notFound();
  const { user, profile } = await requireUser();
  const [[prog], bands, errs, metas] = await Promise.all([
    db.select().from(planProgress).where(and(eq(planProgress.userId, user.id), eq(planProgress.week, week), eq(planProgress.day, day))),
    latestBands(user.id), topErrors(user.id, 5), allowedMeta(),
  ]);
  const bn = Object.fromEntries(Object.entries(bands).map(([k, v]) => [k, v!.band])) as Partial<Record<Skill, number>>;
  const pd = planDay(week, day, profile!.minutesPerDay, profile!.autoRebalance ? weightsFromBands(bn) : EVEN);
  const total = pd.items.reduce((s, x) => s + x.minutes, 0);
  const lesson = pd.items.map((it) => it.kind === "lesson" ? pickFor(it, week, day, metas) : undefined).find(Boolean);
  const prev = day > 1 ? `/plan/${week}/${day - 1}` : week > 1 ? `/plan/${week - 1}/7` : null;
  const next = day < 7 ? `/plan/${week}/${day + 1}` : week < 12 ? `/plan/${week + 1}/1` : null;
  return (
    <>
      <Head title={`Tuần ${week} · ${day === 7 ? "Ngày ôn tập" : `Ngày ${day}`}`} sub={`${phaseOf(week).name} · Thời lượng dự kiến ${total} phút`}
        right={<div className="row">{prev && <Link href={prev}>← Ngày trước</Link>}<Link href="/plan">Lộ trình</Link>{next && <Link href={next}>Ngày sau →</Link>}</div>} />
      <div className="grid g2">
        <section className="card">
          <h2>Mục tiêu học tập</h2>
          <p style={{ marginTop: 0 }}>{pd.objective}</p>
          <h2>Các phần trong ngày</h2>
          {pd.items.map((it, i) => {
            const m = pickFor(it, week, day, metas);
            return (
              <div className="task" key={i}>
                <ItemCheck week={week} day={day} idx={i} checked={!!prog?.itemsDone.includes(i)} label={it.label} />
                <span className="t"><Sk k={it.skill} /> {it.label}{m && <><br /><Link href={hrefFor(m)}>{m.title}</Link></>}{it.kind === "review" && <><br /><Link href="/results">Mở sổ lỗi và lịch sử bài làm</Link></>}</span>
                <span className="m">{it.minutes} phút</span>
              </div>
            );
          })}
          <div className="row" style={{ marginTop: 14 }}><DayDone week={week} day={day} done={!!prog?.done} /></div>
        </section>
        <section className="card">
          <h2>Bài giảng ngắn</h2>
          {lesson ? <p style={{ marginTop: 0 }}><Link href={hrefFor(lesson)}>{lesson.title}</Link> (khoảng 10 phút)</p> : <p className="note" style={{ marginTop: 0 }}>Ngày ôn tập không có bài giảng mới. Hãy xem lại sổ lỗi và làm lại câu sai.</p>}
          <h2>Xem lại lỗi</h2>
          {errs.length ? <ul style={{ marginTop: 0 }}>{errs.map((e) => <li key={e.tag}>{e.label}: {e.count} lần{e.example ? <span className="note"> · ví dụ: “{e.example.slice(0, 80)}”</span> : null}</li>)}</ul> : <p className="note">Chưa có lỗi nào được ghi lại.</p>}
          <DayNote week={week} day={day} note={prog?.note ?? ""} />
        </section>
      </div>
    </>
  );
}
