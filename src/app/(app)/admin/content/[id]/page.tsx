import Link from "next/link";
import { notFound } from "next/navigation";
import { adminSaveContent } from "@/app/actions";
import { getContent, requireUser } from "@/lib/data";
import { AudioUpload } from "@/components/AudioUpload";
import { Head } from "@/components/ui";

const TEMPLATES: Record<string, object> = {
  reading: { instructions: "…", passage: ["Đoạn 1", "Đoạn 2"], questions: [{ id: "1", type: "tfng", prompt: "…", accepted: ["TRUE"], explanation: "…", evidence: 0 }] },
  listening: { instructions: "…", transcript: ["Câu 1", "Câu 2"], questions: [{ id: "1", type: "completion", prompt: "… ___ …", accepted: ["12", "twelve"], wordLimit: 2, explanation: "…", evidence: 0 }] },
  writing: { task: 2, prompt: "…", minWords: 250, minutes: 40 },
  speaking: { part: 2, prepSec: 60, speakSec: 120, questions: [], cue: { topic: "Describe …", bullets: ["…"], explain: "and explain …" } },
  lesson: { markdown: "## Mục tiêu\n…" },
};

export default async function EditContent({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const { admin } = await requireUser();
  if (!admin) notFound();
  const { id } = await params;
  const { error } = await searchParams;
  const c = id === "new" ? null : await getContent(id);
  if (id !== "new" && !c) notFound();
  const body = c ? { ...(c.body as Record<string, unknown>) } : TEMPLATES.reading;
  const audio = (body as { audioUrl?: string }).audioUrl;
  delete (body as { audioUrl?: string }).audioUrl;
  return (
    <>
      <Head title={c ? `Sửa: ${c.title}` : "Thêm nội dung"} right={<Link href="/admin">← Danh sách</Link>} />
      {error === "json" && <p className="alert">Nội dung JSON không hợp lệ, chưa lưu.</p>}
      <form action={adminSaveContent} className="grid g2">
        <section className="card grid">
          <h2 style={{ margin: 0 }}>Thông tin bài</h2>
          <div className="field"><label htmlFor="id">Mã (chữ thường, số, gạch nối)</label><input type="text" id="id" name="id" required defaultValue={c?.id ?? ""} readOnly={!!c} /></div>
          <div className="field"><label htmlFor="title">Tiêu đề</label><input type="text" id="title" name="title" required defaultValue={c?.title ?? ""} /></div>
          <div className="row">
            <div className="field"><label htmlFor="kind">Loại</label><select id="kind" name="kind" defaultValue={c?.kind ?? "practice"}><option value="lesson">Bài giảng</option><option value="practice">Bài luyện</option><option value="mock">Thi thử</option></select></div>
            <div className="field"><label htmlFor="skill">Kỹ năng</label><select id="skill" name="skill" defaultValue={c?.skill ?? "R"}><option value="L">Listening</option><option value="R">Reading</option><option value="W">Writing</option><option value="S">Speaking</option><option value="ALL">Tổng hợp</option></select></div>
          </div>
          <div className="row">
            <div className="field"><label htmlFor="questionType">Dạng bài</label><input type="text" id="questionType" name="questionType" defaultValue={c?.questionType ?? "tfng"} /></div>
            <div className="field"><label htmlFor="topic">Chủ đề</label><input type="text" id="topic" name="topic" defaultValue={c?.topic ?? ""} /></div>
          </div>
          <div className="row">
            <div className="field"><label htmlFor="difficulty">Độ khó (1–5)</label><input type="number" id="difficulty" name="difficulty" min={1} max={5} defaultValue={c?.difficulty ?? 3} /></div>
            <div className="field"><label htmlFor="estMinutes">Thời lượng (phút)</label><input type="number" id="estMinutes" name="estMinutes" min={1} defaultValue={c?.estMinutes ?? 15} /></div>
            <div className="field"><label htmlFor="weeks">Tuần gợi ý (vd: 3,4)</label><input type="text" id="weeks" name="weeks" defaultValue={c?.weeks.join(",") ?? ""} /></div>
          </div>
          <AudioUpload initial={audio} />
          <div className="field">
            <label htmlFor="body">Nội dung (JSON): passage/transcript, câu hỏi, đáp án tương đương (accepted), giải thích, vị trí bằng chứng (evidence)</label>
            <textarea id="body" name="body" style={{ minHeight: 360, fontFamily: "ui-monospace, monospace", fontSize: 14 }} defaultValue={JSON.stringify(body, null, 2)} />
            <span className="note">Mẫu: {Object.keys(TEMPLATES).join(", ")} — xem file README phần “Định dạng nội dung”.</span>
          </div>
        </section>
        <section className="card grid" style={{ alignContent: "start" }}>
          <h2 style={{ margin: 0 }}>Nguồn gốc và quyền sử dụng</h2>
          <div className="field"><label htmlFor="sourceType">Loại nguồn</label><select id="sourceType" name="sourceType" defaultValue={c?.sourceType ?? "original"}><option value="original">Tự biên soạn</option><option value="licensed">Có giấy phép</option><option value="public_domain">Public domain</option><option value="cc_by">CC BY</option></select></div>
          <div className="field"><label htmlFor="sourceName">Tên nguồn / tác giả</label><input type="text" id="sourceName" name="sourceName" required defaultValue={c?.sourceName ?? "Đội biên soạn nội bộ"} /></div>
          <div className="field"><label htmlFor="sourceUrl">Link nguồn</label><input type="url" id="sourceUrl" name="sourceUrl" defaultValue={c?.sourceUrl ?? ""} /></div>
          <div className="field"><label htmlFor="referenceDate">Ngày tham chiếu</label><input type="date" id="referenceDate" name="referenceDate" defaultValue={c?.referenceDate ?? ""} /></div>
          <div className="field"><label htmlFor="licenseStatus">Trạng thái quyền sử dụng</label><select id="licenseStatus" name="licenseStatus" defaultValue={c?.licenseStatus ?? "pending"}><option value="allowed">Được phép</option><option value="pending">Chờ xác minh</option><option value="blocked">Bị chặn</option></select></div>
          <div className="field"><label htmlFor="licenseNote">Ghi chú quyền sử dụng</label><input type="text" id="licenseNote" name="licenseNote" defaultValue={c?.licenseNote ?? ""} /></div>
          <p className="note">Không đưa đề thi IELTS có bản quyền (ví dụ sách Cambridge) vào nếu không có giấy phép. Website không có nhãn “đề thi chính thức”.</p>
          <div><button className="btn">Lưu</button></div>
        </section>
      </form>
    </>
  );
}
