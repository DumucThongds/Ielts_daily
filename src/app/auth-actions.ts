"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, SESSION_DAYS, checkCredentials, createToken } from "@/lib/auth";
import { ensureAdminUser } from "@/lib/data";

type LoginState = { err: string; username: string } | null;

export async function login(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const u = String(fd.get("username") ?? ""), p = String(fd.get("password") ?? "");
  if (!process.env.APP_USERNAME || !process.env.APP_PASSWORD) return { err: "Chưa cấu hình APP_USERNAME / APP_PASSWORD trên máy chủ.", username: u };
  if (!checkCredentials(u, p)) {
    await new Promise((r) => setTimeout(r, 600)); // làm chậm thử mật khẩu hàng loạt
    return { err: "Tên đăng nhập hoặc mật khẩu không đúng.", username: u };
  }
  await ensureAdminUser();
  (await cookies()).set(COOKIE, createToken(), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: SESSION_DAYS * 86400,
  });
  redirect("/dashboard");
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect("/");
}
