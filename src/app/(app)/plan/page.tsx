import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { planProgress } from "@/db/schema";
import { requireUser } from "@/lib/data";
import { currentDay, PHASES, WEEKS, MILESTONE } from "@/lib/plan";
import { Head } from "@/components/ui";

export default async function Plan() {
  const { user, profile } = await requireUser();
  const cur = currentDay(profile!.planStart);
  const prog = await db.select().from(planProgress).where(eq(planProgress.userId, user.id));
  const done = new Set(prog.filter((r) => r.done).map((r) => `${r.week}-${r.day}`));
  return (
    <>
      <Head title="Lộ trình 12 tuần" sub={`${done.size}/84 ngày hoàn thành. Bấm vào một ngày để xem mục tiêu, bài giảng và bài luyện.`} />
      <div className="card">
        {PHASES.map((p) => (
          <div key={p.from}>
            <p className="phase">{p.name} · Tuần {p.from}–{p.to}</p>
            {Array.from({ length: p.to - p.from + 1 }, (_, i) => p.from + i).map((w) => (
              <div className="wk" key={w}>
                <div className="lab"><b>Tuần {w}{MILESTONE[w] ? ` · ${MILESTONE[w]}` : ""}</b><span>{WEEKS[w - 1][0]}</span></div>
                <div className="days">
                  {Array.from({ length: 7 }, (_, j) => j + 1).map((d) => {
                    const k = `${w}-${d}`, dn = done.has(k), td = w === cur.week && d === cur.day;
                    return (
                      <Link key={d} href={`/plan/${w}/${d}`} className={`${dn ? "done" : ""} ${td ? "today" : ""} ${d === 7 ? "rev" : ""}`}
                        aria-label={`Tuần ${w} ngày ${d}${dn ? ", đã xong" : ""}${td ? ", hôm nay" : ""}`}>
                        {d === 7 ? "Ôn" : `N${d}`}<span>{dn ? "Xong" : td ? "Hôm nay" : ""}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
