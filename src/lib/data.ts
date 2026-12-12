import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, desc, eq, sql } from "drizzle-orm";
import { ADMIN_ID, COOKIE, verifyToken } from "./auth";
import { db } from "@/db";
import { contentItem, dailyActivity, errorLog, profile, score, user as userTable } from "@/db/schema";
import { SEED } from "@/content/seed";
import type { Skill } from "./ielts";
import { todayVN } from "./plan";

let userReady = false;
/** Phiên đăng nhập hiện tại; tạo bản ghi người dùng duy nhất nếu chưa có. */
export async function getSession() {
  const id = verifyToken((await cookies()).get(COOKIE)?.value);
  if (id !== ADMIN_ID) return null;
  const u = adminUser();
  if (!userReady) await ensureAdminUser();
  return { user: u };
}

const adminUser = () => {
  const name = process.env.APP_USERNAME || "Admin";
  return { id: ADMIN_ID, name, email: `${name.toLowerCase()}@local` };
};

/** Tạo dòng user cho tài khoản duy nhất nếu chưa có (gọi khi đăng nhập). */
export async function ensureAdminUser() {
  await db.insert(userTable).values({ ...adminUser(), emailVerified: true }).onConflictDoNothing();
  userReady = true;
}

/** Bắt buộc đăng nhập; trả về user + hồ sơ học (chuyển tới onboarding nếu chưa có). */
export async function requireUser(opts: { allowNoProfile?: boolean } = {}) {
  const s = await getSession();
  if (!s) redirect("/");
  const [p] = await db.select().from(profile).where(eq(profile.userId, s.user.id));
  if (!p && !opts.allowNoProfile) redirect("/onboarding");
  const admin = true; // chỉ có một tài khoản, là quản trị viên
  const teacher = true;
  return { user: s.user, profile: p, admin, teacher };
}

/** Nạp bộ nội dung mẫu nếu bảng nội dung còn trống. */
export async function ensureSeed(force = false) {
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(contentItem);
  if (n > 0 && !force) return 0;
  for (const s of SEED) {
    await db
      .insert(contentItem)
      .values({ ...s, body: s.body as object, sourceType: "original", sourceName: "Đội biên soạn nội bộ", referenceDate: "2026-12-11", licenseStatus: "allowed", licenseNote: "Tự biên soạn theo định dạng IELTS, không phải đề thi chính thức" })
      .onConflictDoNothing();
  }
  return SEED.length;
}

export async function getContent(id: string) {
  const [c] = await db.select().from(contentItem).where(eq(contentItem.id, id));
  return c;
}

/** Band ước tính mới nhất từng kỹ năng; điểm giáo viên được ưu tiên cho cùng bài làm. */
export async function latestBands(userId: string) {
  const rows = await db.select().from(score).where(eq(score.userId, userId)).orderBy(desc(score.createdAt)).limit(200);
  const res: Partial<Record<Skill, { band: number; source: string }>> = {};
  const byAttempt = new Map<number, typeof rows>();
  for (const r of rows) byAttempt.set(r.attemptId, [...(byAttempt.get(r.attemptId) ?? []), r]);
  for (const r of rows) {
    const k = r.skill as Skill;
    if (res[k]) continue;
    const same = byAttempt.get(r.attemptId)!;
    const best = same.find((x) => x.source === "teacher") ?? r;
    res[k] = { band: best.band, source: best.source };
  }
  return res;
}

export async function addMinutes(userId: string, minutes: number) {
  if (!minutes) return;
  const day = todayVN();
  await db
    .insert(dailyActivity)
    .values({ userId, day, minutes: Math.max(0, minutes) })
    .onConflictDoUpdate({ target: [dailyActivity.userId, dailyActivity.day], set: { minutes: sql`greatest(0, ${dailyActivity.minutes} + ${minutes})` } });
}

export async function activityStats(userId: string) {
  const rows = await db.select().from(dailyActivity).where(eq(dailyActivity.userId, userId)).orderBy(desc(dailyActivity.day));
  const total = rows.reduce((s, r) => s + r.minutes, 0);
  const active = new Set(rows.filter((r) => r.minutes > 0).map((r) => r.day));
  let streak = 0;
  let d = new Date(todayVN() + "T00:00:00Z");
  if (!active.has(d.toISOString().slice(0, 10))) d = new Date(d.getTime() - 864e5);
  while (active.has(d.toISOString().slice(0, 10))) {
    streak++;
    d = new Date(d.getTime() - 864e5);
  }
  return { total, streak, rows };
}

export async function logError(userId: string, skill: string, tag: string, label: string, example?: string) {
  await db
    .insert(errorLog)
    .values({ userId, skill, tag, label, example })
    .onConflictDoUpdate({ target: [errorLog.userId, errorLog.tag], set: { count: sql`${errorLog.count} + 1`, lastSeen: new Date(), example: example ?? null } });
}

export async function topErrors(userId: string, limit = 8, skill?: string) {
  return db
    .select()
    .from(errorLog)
    .where(skill ? and(eq(errorLog.userId, userId), eq(errorLog.skill, skill)) : eq(errorLog.userId, userId))
    .orderBy(desc(errorLog.count))
    .limit(limit);
}
