import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contentItem } from "@/db/schema";
import type { PlanItem } from "./plan";
import { SKILL_SLUG } from "./ielts";

export type Meta = { id: string; kind: string; skill: string; weeks: number[]; title: string; questionType: string };

export async function allowedMeta(): Promise<Meta[]> {
  return db.select({ id: contentItem.id, kind: contentItem.kind, skill: contentItem.skill, weeks: contentItem.weeks, title: contentItem.title, questionType: contentItem.questionType })
    .from(contentItem).where(eq(contentItem.licenseStatus, "allowed"));
}

export function hrefFor(m: Meta): string {
  if (m.kind === "lesson") return `/lesson/${m.id}`;
  if (m.kind === "mock") return `/mock/${m.id}`;
  return `/practice/${m.id}`;
}

const MOCK_BY_WEEK: Record<number, string[]> = { 1: ["mock-placement"], 2: ["mock-mini-1"], 8: ["mock-1"] };

/** Chọn nội dung cụ thể cho một mục trong lộ trình. */
export function pickFor(item: PlanItem, week: number, day: number, metas: Meta[]): Meta | undefined {
  if (item.skill === "X") {
    if (item.kind !== "mock") return undefined;
    const ids = MOCK_BY_WEEK[week] ?? [];
    return metas.find((m) => ids.includes(m.id)) ?? metas.filter((m) => m.kind === "mock" && m.id !== "mock-placement")[week % 2];
  }
  const kind = item.kind === "lesson" ? "lesson" : "practice";
  const pool = metas.filter((m) => m.kind === kind && m.skill === item.skill);
  if (!pool.length) return undefined;
  const near = pool.filter((m) => m.weeks.includes(week));
  const list = near.length ? near : pool.slice().sort((a, b) => Math.abs((a.weeks[0] ?? 0) - week) - Math.abs((b.weeks[0] ?? 0) - week));
  return list[(day - 1) % list.length];
}

export const skillHref = (k: string) => `/skills/${SKILL_SLUG[k]}`;
