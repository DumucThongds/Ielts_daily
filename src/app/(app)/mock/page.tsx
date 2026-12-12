import Link from "next/link";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { attempt, contentItem } from "@/db/schema";
import { ensureSeed, requireUser } from "@/lib/data";
import type { MockBody } from "@/lib/ielts";
import { Head } from "@/components/ui";

export default async function Mocks() {
  const { user } = await requireUser();
  await ensureSeed();
  const [mocks, atts] = await Promise.all([
    db.select().from(contentItem).where(and(eq(contentItem.kind, "mock"), eq(contentItem.licenseStatus, "allowed"))),
    db.select({ mockId: attempt.mockId, contentId: attempt.contentId }).from(attempt).where(and(eq(attempt.userId, user.id), eq(attempt.mode, "mock"))),
  ]);
  return (
    <>
      <Head title="Thi thử" sub="Làm theo thời gian thật. Audio không tua, transcript và đáp án khóa đến khi nộp." />
      <div className="grid g2">
        {mocks.map((m) => {
          const secs = (m.body as MockBody).sections;
          const done = new Set(atts.filter((a) => a.mockId === m.id).map((a) => a.contentId));
          const n = secs.filter((s) => done.has(s)).length;
          return (
            <div className="card" key={m.id}>
              <div className="row between"><h3 style={{ margin: 0 }}>{m.title}</h3><span className="tag">Tuần {m.weeks.join(", ")}</span></div>
              <p className="note">{secs.length} phần · khoảng {(m.body as MockBody).minutes} phút</p>
              <div className="bar" style={{ marginBottom: 10 }}><i style={{ width: `${(n / secs.length) * 100}%` }} /></div>
              <Link className="btn" href={`/mock/${m.id}`}>{n === 0 ? "Bắt đầu" : n < secs.length ? `Tiếp tục (${n}/${secs.length})` : "Xem kết quả"}</Link>
            </div>
          );
        })}
      </div>
      <p className="note">Toàn bộ bài thi thử do website tự biên soạn theo định dạng IELTS, không phải đề thi chính thức.</p>
    </>
  );
}
