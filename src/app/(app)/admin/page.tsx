import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { contentItem } from "@/db/schema";
import { adminSeed } from "@/app/actions";
import { requireUser } from "@/lib/data";
import { aiEnabled } from "@/lib/ai";
import { QTYPE_LABEL } from "@/lib/ielts";
import { Head, Sk } from "@/components/ui";

const LIC: Record<string, [string, string]> = { allowed: ["ok", "Được phép"], pending: ["pend", "Chờ xác minh"], blocked: ["bad", "Bị chặn"] };

export default async function Admin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { admin } = await requireUser();
  if (!admin) notFound();
  const { saved } = await searchParams;
  const rows = await db.select().from(contentItem).orderBy(contentItem.skill, contentItem.kind, contentItem.id);
  return (
    <>
      <Head title="Quản trị nội dung" sub="Thêm, sửa bài học, đề luyện, đáp án, giải thích và file nghe. Chỉ nội dung “Được phép” mới hiển thị cho người học."
        right={<div className="row"><Link className="btn" href="/admin/content/new">Thêm nội dung</Link><Link className="btn alt" href="/admin/grading">Chấm bài</Link></div>} />
      {saved && <p className="alert">Đã lưu “{saved}”.</p>}
      <section className="card" style={{ marginBottom: 16 }}>
        <div className="row between">
          <span>Chấm AI: <b className={aiEnabled() ? "ok" : "pend"}>{aiEnabled() ? "đang bật" : "chưa bật (thiếu ANTHROPIC_API_KEY)"}</b> · Lưu ghi âm: <b className={process.env.BLOB_READ_WRITE_TOKEN ? "ok" : "pend"}>{process.env.BLOB_READ_WRITE_TOKEN ? "đang bật" : "chưa bật (thiếu BLOB_READ_WRITE_TOKEN)"}</b></span>
          <form action={adminSeed}><button className="btn alt">Nạp lại bộ nội dung mẫu</button></form>
        </div>
        <p className="note" style={{ marginBottom: 0 }}>“Nạp lại” chỉ thêm các mục mẫu còn thiếu, không ghi đè mục đã sửa.</p>
      </section>
      <section className="card scroll">
        <table className="stack">
          <thead><tr><th>Mã</th><th>Tiêu đề</th><th>Kỹ năng</th><th>Dạng</th><th>Nguồn</th><th>Tham chiếu</th><th>Quyền</th></tr></thead>
          <tbody>{rows.map((c) => (
            <tr key={c.id}>
              <td data-l="Mã"><Link href={`/admin/content/${c.id}`}>{c.id}</Link></td><td data-l="Tiêu đề">{c.title}</td><td data-l="Kỹ năng"><Sk k={c.skill} /></td>
              <td data-l="Dạng">{c.kind} · {QTYPE_LABEL[c.questionType] ?? c.questionType}</td><td data-l="Nguồn">{c.sourceName}{c.sourceUrl && <> · <a href={c.sourceUrl}>link</a></>}</td>
              <td data-l="Tham chiếu">{c.referenceDate ?? "—"}</td><td data-l="Quyền" className={LIC[c.licenseStatus]?.[0]}>{LIC[c.licenseStatus]?.[1] ?? c.licenseStatus}</td>
            </tr>
          ))}</tbody>
        </table>
      </section>
    </>
  );
}
