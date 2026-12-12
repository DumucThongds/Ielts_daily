import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { planProgress } from "@/db/schema";
import { activityStats, ensureSeed, latestBands, requireUser, topErrors } from "@/lib/data";
import { currentDay, phaseOf, planDay, weightsFromBands, EVEN } from "@/lib/plan";
import { fmtBand, overallBand, SKILLS, SKILL_NAME, type Skill } from "@/lib/ielts";
import { allowedMeta, hrefFor, pickFor } from "@/lib/pick";
import { ItemCheck } from "@/components/ItemCheck";
import { Sk, SourceTag } from "@/components/ui";

export default async function Dashboard() {
  const { user, profile } = await requireUser();
  await ensureSeed();
  const p = profile!;
  const cur = currentDay(p.planStart);
  const [progress, bands, act, errs, metas] = await Promise.all([
    db.select().from(planProgress).where(eq(planProgress.userId, user.id)),
    latestBands(user.id), activityStats(user.id), topErrors(user.id, 5), allowedMeta(),
  ]);
  const bandNums = Object.fromEntries(Object.entries(bands).map(([k, v]) => [k, v!.band])) as Partial<Record<Skill, number>>;
  const weights = p.autoRebalance ? weightsFromBands(bandNums) : EVEN;
  const today = planDay(cur.week, cur.day, p.minutesPerDay, weights);
  const todayProg = progress.find((r) => r.week === cur.week && r.day === cur.day);
  const doneDays = progress.filter((r) => r.done).length;
  const doneWeeks = Array.from({ length: 12 }, (_, i) => progress.filter((r) => r.week === i + 1 && r.done).length === 7);
  const ov = overallBand(Object.values(bandNums));
  const weekly = Array.from({ length: 12 }, (_, i) => {
    const start = Date.parse(p.planStart) + i * 7 * 864e5;
    return act.rows.filter((r) => { const t = Date.parse(r.day); return t >= start && t < start + 7 * 864e5; }).reduce((s, r) => s + r.minutes, 0);
  });
  const maxW = Math.max(p.minutesPerDay * 7, ...weekly);
  const weak = (Object.entries(weights) as [Skill, number][]).find(([, w]) => w > 1)?.[0];
  return (
    <>
      <div className="top"><div><h1>Chào {user.name?.split(" ").slice(-1)[0] || "bạn"}, hôm nay là Tuần {cur.week} · {cur.day === 7 ? "Ngày ôn tập" : `Ngày ${cur.day}`}</h1><p className="sub">Giai đoạn: {phaseOf(cur.week).name}</p></div></div>
      <section className="hero" aria-label="Tiến độ">
        <div>
          <div className="row" style={{ gap: 28 }}>
            <div><div className="big">{doneDays}<span style={{ fontSize: 20 }}>/84</span></div><div className="note">ngày hoàn thành</div></div>
            <div><div className="big">{act.streak}</div><div className="note">ngày streak</div></div>
            <div><div className="big">{(act.total / 60).toFixed(1).replace(".", ",")}</div><div className="note">giờ đã học</div></div>
          </div>
          <div className="weeks" aria-label="Tiến độ 12 tuần">{doneWeeks.map((d, i) => <span key={i} className={`${d ? "done" : ""} ${i + 1 === cur.week ? "cur" : ""}`}>T{i + 1}</span>)}</div>
          <div className="bar" style={{ marginTop: 12 }}><i style={{ width: `${Math.round((doneDays / 84) * 100)}%` }} /></div>
          <p className="note" style={{ margin: "6px 0 0" }}>{Math.round((doneDays / 84) * 100)}% lộ trình</p>
        </div>
        <div>
          <div className="note">Band tổng ước tính</div>
          <div className="big" style={{ fontSize: 56 }}>{fmtBand(ov)}</div>
          <p className="note">Mục tiêu học tập {p.targetBand.toFixed(1)} · bắt đầu {p.startBand.toFixed(1)}<br />Tổng hợp từ điểm tự động, AI ước tính, tự chấm và giáo viên. Không phải điểm thi chính thức.</p>
        </div>
      </section>
      <div className="grid g4" style={{ marginBottom: 16 }}>
        {SKILLS.map((k) => (
          <div className="card band" key={k}>
            <span style={{ alignSelf: "flex-start" }}><Sk k={k} /></span>
            <b>{fmtBand(bands[k]?.band)}</b>
            {bands[k] ? <SourceTag source={bands[k]!.source} /> : <span className="note">Chưa có bài chấm</span>}
          </div>
        ))}
      </div>
      <div className="grid g2">
        <section className="card">
          <h2>Việc cần làm hôm nay</h2>
          <p className="note" style={{ marginTop: -6 }}>{today.objective} · {today.items.reduce((s, x) => s + x.minutes, 0)} phút</p>
          {today.items.map((it, i) => {
            const m = pickFor(it, cur.week, cur.day, metas);
            return (
              <div className="task" key={i}>
                <ItemCheck week={cur.week} day={cur.day} idx={i} checked={!!todayProg?.itemsDone.includes(i)} label={it.label} />
                <span className="t"><Sk k={it.skill} /> {it.label}{m && <> · <Link href={hrefFor(m)}>{m.title}</Link></>}</span>
                <span className="m">{it.minutes} ph</span>
              </div>
            );
          })}
          <div className="row" style={{ marginTop: 12 }}><Link className="btn" href={`/plan/${cur.week}/${cur.day}`}>Mở ngày học hôm nay</Link></div>
        </section>
        <section className="card">
          <h2>Thời lượng học theo tuần</h2>
          <div className="chart" role="img" aria-label={`Số phút học mỗi tuần: ${weekly.map((m, i) => `tuần ${i + 1} ${m}`).join(", ")}`}>
            {weekly.map((m, i) => <div key={i}><span>{m || ""}</span><i className={i + 1 === cur.week ? "now" : ""} style={{ height: `${(m / maxW) * 100}%` }} />T{i + 1}</div>)}
          </div>
          <p className="note">Mục tiêu {p.minutesPerDay * 7} phút/tuần.</p>
          <h3 style={{ marginTop: 14 }}>Đề xuất theo điểm yếu</h3>
          {weak ? <p style={{ margin: 0 }}>{SKILL_NAME[weak]} đang thấp nhất, nên lộ trình được tăng thêm 30% thời lượng cho kỹ năng này. <Link href="/profile">Tắt tự động điều chỉnh</Link></p>
            : <p style={{ margin: 0 }} className="note">Bốn kỹ năng đang cân bằng hoặc chưa đủ dữ liệu. Hệ thống sẽ điều chỉnh sau khi có điểm cả 4 kỹ năng.</p>}
          {errs.length > 0 && <><h3 style={{ marginTop: 14 }}>Lỗi lặp lại nhiều nhất</h3><ul style={{ margin: 0 }}>{errs.map((e) => <li key={e.tag}>{e.label} ({e.count} lần)</li>)}</ul></>}
        </section>
      </div>
    </>
  );
}
