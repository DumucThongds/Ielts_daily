"use client";
import { useActionState } from "react";
import { login } from "@/app/auth-actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} style={{ display: "grid", gap: 12 }}>
      <label htmlFor="username">Tên đăng nhập</label>
      <input id="username" name="username" autoComplete="username" defaultValue={state?.username ?? ""} key={state?.username} required />
      <label htmlFor="password">Mật khẩu</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required />
      {state && <p role="alert" style={{ color: "var(--bad, #c0392b)", margin: 0 }}>{state.err}</p>}
      <button className="btn" type="submit" disabled={pending}>{pending ? "Đang đăng nhập…" : "Đăng nhập"}</button>
    </form>
  );
}
