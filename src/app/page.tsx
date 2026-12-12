import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { getSession } from "@/lib/data";
import { PHASES } from "@/lib/plan";

export default async function Home() {
  const s = await getSession().catch(() => null);
  if (s) redirect("/dashboard");
  return (
    <div className="login">
      <div className="l">
        <div className="logo" style={{ padding: 0 }}>IELTS 7.0<small>Lộ trình 12 tuần</small></div>
        <h1>Mỗi ngày 60–90 phút, từ band 5.5 hướng tới 7.0</h1>
        <p style={{ maxWidth: "52ch", color: "#c6cdf5" }}>Lộ trình 84 ngày cân đối Listening, Reading, Writing, Speaking. Hệ thống lưu tiến độ, chấm bài và tăng thời lượng cho kỹ năng yếu.</p>
        <div className="road">{PHASES.map((p) => <div key={p.from}><b>Tuần {p.from}–{p.to}</b>{p.name}</div>)}</div>
        <p className="note" style={{ color: "#c6cdf5" }}>Band 7.0 là mục tiêu học tập, không phải cam kết kết quả thi.</p>
      </div>
      <div className="r">
        <h2>Đăng nhập để bắt đầu</h2>
        <p className="note">Tiến độ và bài làm được lưu trên tài khoản của bạn.</p>
        <LoginForm />
      </div>
    </div>
  );
}
