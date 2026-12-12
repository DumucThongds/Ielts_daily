import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contentItem } from "@/db/schema";
import { ensureSeed, requireUser } from "@/lib/data";
import { QTYPE_LABEL, SKILL_NAME } from "@/lib/ielts";
import { hrefFor } from "@/lib/pick";
import { Head, Sk } from "@/components/ui";

const KIND: Record<string, string> = { lesson: "Bài giảng", practice: "Bài luyện", mock: "Thi thử" };

export default async function Library({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireUser();
  await ensureSeed();
  const f = await searchParams;
  const all = await db.select().from(contentItem).where(eq(contentItem.licenseStatus, "allowed"));
  const q = (f.q ?? "").toLowerCase();
  const rows = all.filter((c) =>
    (!q || c.title.toLowerCase().includes(q) || c.topic.toLowerCase().includes(q) || (QTYPE_LABEL[c.questionType] ?? c.questionType).toLowerCase().includes(q)) &&
    (!f.skill || c.skill === f.skill) && (!f.kind || c.kind === f.kind) && (!f.type || c.questionType === f.type) && (!f.topic || c.topic === f.topic) && (!f.dif || c.difficulty === Number(f.dif)));
  const opt = (k: keyof typeof all[number]) => [...new Set(all.map((c) => String(c[k])))].sort();
  return (
    <>
      <Head title="Kho bài học và bài thi" sub={`${rows.length}/${all.length} mục · chỉ hiển thị nội dung đã xác minh quyền sử dụng`} />
      <form className="card row" style={{ marginBottom: 16 }} role="search">
        <input type="search" name="q" defaultValue={f.q} placeholder="Tìm theo tên, chủ đề, dạng bài…" aria-label="Tìm kiếm" style={{ flex: "1 1 220px" }} />
        <select name="skill" defaultValue={f.skill ?? ""} aria-label="Kỹ năng"><option value="">Mọi kỹ năng</option>{["L", "R", "W", "S", "ALL"].map((k) => <option key={k} value={k}>{SKILL_NAME[k]}</option>)}</select>
        <select name="kind" defaultValue={f.kind ?? ""} aria-label="Loại"><option value="">Mọi loại</option>{Object.entries(KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select name="type" defaultValue={f.type ?? ""} aria-label="Dạng bài"><option value="">Mọi dạng bài</option>{opt("questionType").map((t) => <option key={t} value={t}>{QTYPE_LABEL[t] ?? t}</option>)}</select>
        <select name="topic" defaultValue={f.topic ?? ""} aria-label="Chủ đề"><option value="">Mọi chủ đề</option>{opt("topic").map((t) => <option key={t}>{t}</option>)}</select>
        <select name="dif" defaultValue={f.dif ?? ""} aria-label="Độ khó"><option value="">Mọi độ khó</option>{[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>Độ khó {d}/5</option>)}</select>
        <button className="btn">Lọc</button><Link href="/library">Xóa lọc</Link>
      </form>
      <div className="card scroll">
        <table className="stack">
          <thead><tr><th>Bài</th><th>Kỹ năng</th><th>Loại</th><th>Dạng bài</th><th>Chủ đề</th><th>Độ khó</th><th>Thời lượng</th></tr></thead>
          <tbody>{rows.map((c) => (
            <tr key={c.id}>
              <td data-l="Bài"><Link href={hrefFor(c)}>{c.title}</Link></td><td data-l="Kỹ năng"><Sk k={c.skill} /></td><td data-l="Loại">{KIND[c.kind]}</td>
              <td data-l="Dạng bài">{QTYPE_LABEL[c.questionType] ?? c.questionType}</td><td data-l="Chủ đề">{c.topic}</td><td data-l="Độ khó">{c.difficulty}/5</td><td data-l="Thời lượng">{c.estMinutes} ph</td>
            </tr>
          ))}</tbody>
        </table>
        {rows.length === 0 && <p className="note">Không có bài phù hợp.</p>}
      </div>
    </>
  );
}
