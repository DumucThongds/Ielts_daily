"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { attempt, contentItem, draft, planProgress, profile, score } from "@/db/schema";
import { addMinutes, ensureSeed, getContent, logError, requireUser } from "@/lib/data";
import { countWords, gradeQuestion, overallBand, QTYPE_LABEL, rawToBand, roundBand, type ListeningBody, type ReadingBody, type SpeakingBody, type WritingBody } from "@/lib/ielts";
import { aiEnabled, AI_MODEL, scoreSpeaking, scoreWriting } from "@/lib/ai";
import { planDay, todayVN } from "@/lib/plan";

/* ---------- hồ sơ ---------- */
export async function saveProfile(fd: FormData) {
  const { user, profile: p } = await requireUser({ allowNoProfile: true });
  const v = {
    startBand: Number(fd.get("startBand") ?? 5.5),
    targetBand: Number(fd.get("targetBand") ?? 7),
    examDate: (fd.get("examDate") as string) || null,
    minutesPerDay: Number(fd.get("minutesPerDay") ?? 75),
    reminderTime: (fd.get("reminderTime") as string) || null,
    autoRebalance: fd.get("autoRebalance") === "on",
  };
  if (p) {
    await db.update(profile).set(v).where(eq(profile.userId, user.id));
    revalidatePath("/", "layout");
    return;
  }
  await db.insert(profile).values({ userId: user.id, planStart: todayVN(), ...v, autoRebalance: true });
  await ensureSeed();
  redirect("/mock/mock-placement");
}

/* ---------- lộ trình ---------- */
async function getProgress(userId: string, week: number, day: number) {
  const [r] = await db.select().from(planProgress).where(and(eq(planProgress.userId, userId), eq(planProgress.week, week), eq(planProgress.day, day)));
  return r;
}
export async function toggleItem(week: number, day: number, idx: number, checked: boolean) {
  const { user, profile: p } = await requireUser();
  const r = await getProgress(user.id, week, day);
  const set = new Set(r?.itemsDone ?? []);
  checked ? set.add(idx) : set.delete(idx);
  const itemsDone = [...set];
  await db.insert(planProgress).values({ userId: user.id, week, day, itemsDone })
    .onConflictDoUpdate({ target: [planProgress.userId, planProgress.week, planProgress.day], set: { itemsDone } });
  const it = planDay(week, day, p!.minutesPerDay).items[idx];
  if (it) await addMinutes(user.id, checked ? it.minutes : -it.minutes);
  revalidatePath("/dashboard");
  revalidatePath(`/plan/${week}/${day}`);
}
export async function toggleDay(week: number, day: number, done: boolean) {
  const { user } = await requireUser();
  await db.insert(planProgress).values({ userId: user.id, week, day, done, completedAt: done ? new Date() : null })
    .onConflictDoUpdate({ target: [planProgress.userId, planProgress.week, planProgress.day], set: { done, completedAt: done ? new Date() : null } });
  revalidatePath("/plan");
  revalidatePath("/dashboard");
  revalidatePath(`/plan/${week}/${day}`);
}
export async function saveNote(week: number, day: number, note: string) {
  const { user } = await requireUser();
  await db.insert(planProgress).values({ userId: user.id, week, day, note })
    .onConflictDoUpdate({ target: [planProgress.userId, planProgress.week, planProgress.day], set: { note } });
}

/* ---------- Listening / Reading: chấm tự động ---------- */
export type ObjectiveResult = {
  attemptId: number; correct: number; total: number; band: number;
  items: { id: string; ok: boolean; given: string; answer: string; explanation: string; evidence?: number }[];
  reveal: string[]; // transcript hoặc passage để hiển thị bằng chứng
};
export async function submitObjective(contentId: string, answers: Record<string, string>, timeSpentSec: number, mockId?: string): Promise<ObjectiveResult> {
  const { user } = await requireUser();
  const c = await getContent(contentId);
  if (!c || (c.skill !== "L" && c.skill !== "R")) throw new Error("Không tìm thấy bài");
  const body = c.body as ReadingBody & ListeningBody;
  const qs = body.questions;
  const items = qs.map((q) => {
    const given = answers[q.id] ?? "";
    const over = q.type === "completion" && !!q.wordLimit && countWords(given) > q.wordLimit;
    return { id: q.id, ok: gradeQuestion(q, given), given, answer: q.accepted[0], explanation: (over ? `Vượt giới hạn ${q.wordLimit} từ (mạo từ cũng tính là một từ). ` : "") + q.explanation, evidence: q.evidence };
  });
  const correct = items.filter((i) => i.ok).length;
  const band = rawToBand(correct, qs.length);
  const [a] = await db.insert(attempt).values({ userId: user.id, contentId, skill: c.skill, mode: mockId ? "mock" : "practice", mockId, answers, timeSpentSec }).returning();
  await db.insert(score).values({ attemptId: a.id, userId: user.id, skill: c.skill, band, rawCorrect: correct, rawTotal: qs.length, source: "auto" });
  for (const [i, q] of qs.entries()) {
    if (!items[i].ok) await logError(user.id, c.skill, `${c.skill}:${q.type}`, `${c.skill === "L" ? "Listening" : "Reading"} – ${QTYPE_LABEL[q.type] ?? q.type}`, q.prompt);
  }
  await addMinutes(user.id, Math.round(timeSpentSec / 60));
  revalidatePath("/dashboard");
  return { attemptId: a.id, correct, total: qs.length, band, items, reveal: c.skill === "L" ? body.transcript : body.passage };
}

/* ---------- Writing ---------- */
export async function saveDraft(contentId: string, text: string) {
  const { user } = await requireUser();
  await db.insert(draft).values({ userId: user.id, contentId, text, updatedAt: new Date() })
    .onConflictDoUpdate({ target: [draft.userId, draft.contentId], set: { text, updatedAt: new Date() } });
}

export type AiOutcome = { attemptId: number; mode: "ai" | "self"; band?: number; feedback?: unknown; error?: string };

export async function submitWriting(contentId: string, text: string, timeSpentSec: number, mockId?: string): Promise<AiOutcome> {
  const { user } = await requireUser();
  const c = await getContent(contentId);
  if (!c || c.skill !== "W") throw new Error("Không tìm thấy bài");
  const body = c.body as WritingBody;
  const [a] = await db.insert(attempt).values({ userId: user.id, contentId, skill: "W", mode: mockId ? "mock" : "practice", mockId, text, wordCount: countWords(text), timeSpentSec }).returning();
  await addMinutes(user.id, Math.round(timeSpentSec / 60));
  await db.delete(draft).where(and(eq(draft.userId, user.id), eq(draft.contentId, contentId)));
  if (!aiEnabled()) return { attemptId: a.id, mode: "self" };
  try {
    const promptText = body.prompt + (body.data ? "\n" + body.data.join("\n") : "");
    const r = await scoreWriting(body.task, promptText, text);
    if (!r) return { attemptId: a.id, mode: "self", error: "AI từ chối chấm bài này. Hãy tự chấm theo rubric." };
    const crit = { TR: r.criteria.TR.band, CC: r.criteria.CC.band, LR: r.criteria.LR.band, GRA: r.criteria.GRA.band };
    const band = overallBand(Object.values(crit))!;
    await db.insert(score).values({ attemptId: a.id, userId: user.id, skill: "W", band, criteria: crit, feedback: r, source: "ai_estimate", model: AI_MODEL });
    for (const k of ["TR", "CC", "LR", "GRA"] as const)
      for (const iss of r.criteria[k].issues.slice(0, 2)) await logError(user.id, "W", `W:${iss.tag.toLowerCase()}`, `Writing – ${iss.tag}`, iss.quote);
    revalidatePath("/dashboard");
    return { attemptId: a.id, mode: "ai", band, feedback: r };
  } catch (e) {
    console.error(e);
    return { attemptId: a.id, mode: "self", error: "Không gọi được AI lúc này. Hãy tự chấm theo rubric." };
  }
}

/* ---------- Speaking ---------- */
export async function submitSpeaking(contentId: string, transcript: string, audioUrl: string | null, timeSpentSec: number, mockId?: string): Promise<AiOutcome> {
  const { user } = await requireUser();
  const c = await getContent(contentId);
  if (!c || c.skill !== "S") throw new Error("Không tìm thấy bài");
  const body = c.body as SpeakingBody;
  const [a] = await db.insert(attempt).values({ userId: user.id, contentId, skill: "S", mode: mockId ? "mock" : "practice", mockId, text: transcript, audioUrl, timeSpentSec }).returning();
  await addMinutes(user.id, Math.max(1, Math.round(timeSpentSec / 60)));
  if (!aiEnabled() || countWords(transcript) < 20) return { attemptId: a.id, mode: "self" };
  try {
    const qs = body.cue ? `${body.cue.topic} ${body.cue.bullets.join("; ")} ${body.cue.explain}` : body.questions.join(" | ");
    const r = await scoreSpeaking(body.part, qs, transcript);
    if (!r) return { attemptId: a.id, mode: "self", error: "AI từ chối chấm bài này. Hãy tự chấm theo rubric." };
    return { attemptId: a.id, mode: "ai", feedback: r };
  } catch (e) {
    console.error(e);
    return { attemptId: a.id, mode: "self", error: "Không gọi được AI lúc này. Hãy tự chấm theo rubric." };
  }
}

/** Lưu điểm Speaking: FC/LR/GRA từ AI (nếu có) + Pronunciation tự chấm; hoặc cả 4 tự chấm. */
export async function saveSpeakingScore(attemptId: number, crit: Record<string, number>, aiFeedback: unknown | null) {
  const { user } = await requireUser();
  const [a] = await db.select().from(attempt).where(and(eq(attempt.id, attemptId), eq(attempt.userId, user.id)));
  if (!a) throw new Error("Không tìm thấy bài làm");
  const band = overallBand(Object.values(crit))!;
  await db.insert(score).values({ attemptId, userId: user.id, skill: "S", band, criteria: crit, feedback: aiFeedback as object, source: aiFeedback ? "ai_estimate" : "self", model: aiFeedback ? AI_MODEL : null });
  revalidatePath("/dashboard");
  return band;
}

export async function saveSelfScore(attemptId: number, crit: Record<string, number>) {
  const { user } = await requireUser();
  const [a] = await db.select().from(attempt).where(and(eq(attempt.id, attemptId), eq(attempt.userId, user.id)));
  if (!a) throw new Error("Không tìm thấy bài làm");
  const band = overallBand(Object.values(crit))!;
  await db.insert(score).values({ attemptId, userId: user.id, skill: a.skill, band, criteria: crit, source: "self" });
  revalidatePath("/dashboard");
  return band;
}

/* ---------- giáo viên & quản trị ---------- */
export async function teacherScore(fd: FormData) {
  const { user, teacher } = await requireUser();
  if (!teacher) throw new Error("Không có quyền");
  const attemptId = Number(fd.get("attemptId"));
  const [a] = await db.select().from(attempt).where(eq(attempt.id, attemptId));
  if (!a) return;
  const keys = a.skill === "W" ? ["TR", "CC", "LR", "GRA"] : ["FC", "LR", "GRA", "P"];
  const crit = Object.fromEntries(keys.map((k) => [k, roundBand(Number(fd.get(k)))]));
  await db.insert(score).values({ attemptId, userId: a.userId, skill: a.skill, band: overallBand(Object.values(crit))!, criteria: crit, feedback: { comment: String(fd.get("comment") ?? "") }, source: "teacher", createdBy: user.id });
  revalidatePath("/admin/grading");
}

export async function adminSeed() {
  const { admin } = await requireUser();
  if (!admin) throw new Error("Không có quyền");
  await ensureSeed(true);
  revalidatePath("/admin");
}

export async function adminSaveContent(fd: FormData) {
  const { admin, user } = await requireUser();
  if (!admin) throw new Error("Không có quyền");
  const id = String(fd.get("id")).trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
  let body: unknown;
  try {
    body = JSON.parse(String(fd.get("body")));
  } catch {
    redirect(`/admin/content/${id}?error=json`);
  }
  const audioUrl = String(fd.get("audioUrl") ?? "").trim();
  if (audioUrl && body && typeof body === "object") (body as Record<string, unknown>).audioUrl = audioUrl;
  const v = {
    kind: String(fd.get("kind")), skill: String(fd.get("skill")), questionType: String(fd.get("questionType")), topic: String(fd.get("topic")),
    difficulty: Number(fd.get("difficulty")), estMinutes: Number(fd.get("estMinutes")),
    weeks: String(fd.get("weeks") ?? "").split(",").map((x) => Number(x.trim())).filter((x) => x >= 1 && x <= 12),
    title: String(fd.get("title")), body: body as object,
    sourceType: String(fd.get("sourceType")), sourceName: String(fd.get("sourceName")), sourceUrl: String(fd.get("sourceUrl") || "") || null,
    referenceDate: String(fd.get("referenceDate") || "") || null, licenseStatus: String(fd.get("licenseStatus")), licenseNote: String(fd.get("licenseNote") || "") || null,
    author: user.email, updatedAt: new Date(),
  };
  await db.insert(contentItem).values({ id, ...v }).onConflictDoUpdate({ target: contentItem.id, set: v });
  revalidatePath("/admin");
  revalidatePath("/library");
  redirect("/admin?saved=" + id);
}

/** Chỉ dùng cho giọng đọc máy khi bài nghe chưa có file audio. */
export async function getTtsScript(contentId: string): Promise<string[]> {
  await requireUser();
  const c = await getContent(contentId);
  if (!c || c.skill !== "L") return [];
  const b = c.body as ListeningBody;
  return b.audioUrl ? [] : b.transcript;
}
