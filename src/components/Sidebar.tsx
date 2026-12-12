"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logout } from "@/app/auth-actions";

const NAV: [string, string][] = [
  ["/dashboard", "Tổng quan"], ["/plan", "Lộ trình 12 tuần"], ["g", "Kỹ năng"],
  ["/skills/listening", "Listening"], ["/skills/reading", "Reading"], ["/skills/writing", "Writing"], ["/skills/speaking", "Speaking"],
  ["g", "Kiểm tra"], ["/mock", "Thi thử"], ["/results", "Báo cáo kết quả"], ["/library", "Kho bài"],
  ["g", "Tài khoản"], ["/profile", "Hồ sơ"],
];

export function Sidebar({ name, admin, teacher }: { name: string; admin: boolean; teacher: boolean }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState("");
  useEffect(() => { try { setTheme(localStorage.getItem("theme") ?? ""); } catch {} }, []);
  useEffect(() => setOpen(false), [path]);
  const changeTheme = (t: string) => {
    setTheme(t);
    try { t ? localStorage.setItem("theme", t) : localStorage.removeItem("theme"); } catch {}
    if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
  };
  const nav = [...NAV, ...(teacher ? [["/admin/grading", "Chấm bài"] as [string, string]] : []), ...(admin ? [["/admin", "Quản trị nội dung"] as [string, string]] : [])];
  return (
    <>
      <div className="menu"><button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="side">Menu</button>IELTS 7.0 Lộ trình</div>
      <nav className={`side ${open ? "open" : ""}`} id="side" aria-label="Điều hướng chính">
        <Link href="/dashboard" className="logo">IELTS 7.0<small>Lộ trình 12 tuần</small></Link>
        {nav.map(([h, n], i) =>
          h === "g" ? <div className="grp" key={i}>{n}</div> :
          <Link key={h} href={h} className={`nl ${path === h || (h !== "/admin" && path.startsWith(h + "/")) ? "on" : ""}`}>{n}</Link>,
        )}
        <div className="me">
          <div>{name}</div>
          <label className="note" style={{ color: "#c6cdf5" }} htmlFor="theme">Giao diện</label>
          <select id="theme" value={theme} onChange={(e) => changeTheme(e.target.value)}>
            <option value="">Theo hệ thống</option><option value="light">Sáng</option><option value="dark">Tối</option>
          </select>
          <form action={logout}><button type="submit">Đăng xuất</button></form>
        </div>
      </nav>
    </>
  );
}
