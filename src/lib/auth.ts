import "server-only";
import { createHmac, timingSafeEqual } from "crypto";

/** Đăng nhập một tài khoản duy nhất. Tên và mật khẩu lấy từ biến môi trường, không lưu trong code. */
export const COOKIE = "ielts_session";
export const SESSION_DAYS = 30;
export const ADMIN_ID = "admin";

const secret = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("Thiếu SESSION_SECRET (≥ 32 ký tự)");
  return s;
};
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");
const same = (a: string, b: string) => {
  const x = createHmac("sha256", "cmp").update(a).digest(), y = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(x, y);
};

export function checkCredentials(username: string, password: string) {
  const u = process.env.APP_USERNAME, p = process.env.APP_PASSWORD;
  if (!u || !p) return false;
  // so sánh cả hai vế để thời gian phản hồi không lộ vế nào sai
  const okU = same(username.trim().toLowerCase(), u.trim().toLowerCase());
  const okP = same(password, p);
  return okU && okP;
}

export function createToken() {
  const exp = Date.now() + SESSION_DAYS * 864e5;
  const v = `${ADMIN_ID}.${exp}`;
  return `${v}.${sign(v)}`;
}

export function verifyToken(token?: string | null): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [id, exp, sig] = parts;
  if (Number(exp) < Date.now()) return null;
  try {
    return same(sig, sign(`${id}.${exp}`)) ? id : null;
  } catch {
    return null;
  }
}
