import { redirect } from "next/navigation";
import { saveProfile } from "@/app/actions";
import { requireUser } from "@/lib/data";

export default async function Onboarding() {
  const { profile } = await requireUser({ allowNoProfile: true });
  if (profile) redirect("/dashboard");
  return (
    <main style={{ margin: "0 auto" }}>
      <div className="top"><div><h1>Thiết lập lộ trình</h1><p className="sub">Sau bước này bạn làm bài kiểm tra đầu vào khoảng 60–75 phút. Lộ trình 12 tuần bắt đầu từ hôm nay.</p></div></div>
      <form action={saveProfile} className="card grid" style={{ maxWidth: 640 }}>
        <div className="field"><label htmlFor="startBand">Band hiện tại (tự ước lượng)</label>
          <select id="startBand" name="startBand" defaultValue="5.5">{["4.5", "5.0", "5.5", "6.0", "6.5"].map((b) => <option key={b}>{b}</option>)}</select></div>
        <div className="field"><label htmlFor="targetBand">Band mục tiêu</label>
          <select id="targetBand" name="targetBand" defaultValue="7.0">{["6.0", "6.5", "7.0", "7.5"].map((b) => <option key={b}>{b}</option>)}</select></div>
        <div className="field"><label htmlFor="examDate">Ngày thi dự kiến</label><input type="date" id="examDate" name="examDate" /></div>
        <div className="field"><label htmlFor="minutesPerDay">Thời gian học mỗi ngày</label>
          <select id="minutesPerDay" name="minutesPerDay" defaultValue="75"><option value="60">60 phút</option><option value="75">75 phút</option><option value="90">90 phút</option></select></div>
        <div className="field"><label htmlFor="reminderTime">Giờ học mong muốn</label><input type="time" id="reminderTime" name="reminderTime" defaultValue="20:30" /></div>
        <p className="note">Mục tiêu band sau 12 tuần là mục tiêu học tập. Kết quả thực tế phụ thuộc vào việc học đều và nhiều yếu tố khác.</p>
        <div className="row"><button className="btn">Lưu và làm bài đầu vào</button></div>
      </form>
    </main>
  );
}
