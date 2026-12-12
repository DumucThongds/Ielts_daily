export type Skill = "L" | "R" | "W" | "S";
export const SKILLS: Skill[] = ["L", "R", "W", "S"];
export const SKILL_NAME: Record<string, string> = { L: "Listening", R: "Reading", W: "Writing", S: "Speaking", ALL: "Tổng hợp", X: "Ôn tập" };
export const SKILL_SLUG: Record<string, string> = { L: "listening", R: "reading", W: "writing", S: "speaking" };
export const SLUG_SKILL: Record<string, Skill> = { listening: "L", reading: "R", writing: "W", speaking: "S" };

export const SOURCE_LABEL: Record<string, string> = {
  auto: "Tự động chấm",
  ai_estimate: "AI ước tính",
  self: "Tự chấm",
  teacher: "Giáo viên chấm",
};

export const QTYPE_LABEL: Record<string, string> = {
  tfng: "True/False/Not Given",
  ynng: "Yes/No/Not Given",
  mcq: "Multiple choice",
  completion: "Completion",
  matching: "Matching",
  headings: "Matching Headings",
};

/** Bảng quy đổi số câu đúng /40 sang band, dùng làm tham khảo (có thể chỉnh trong code). */
const LR_TABLE: [number, number][] = [
  [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [6, 3.5], [4, 3], [0, 2.5],
];
export function rawToBand(correct: number, total: number): number {
  if (total <= 0) return 0;
  const scaled = Math.round((correct / total) * 40);
  return LR_TABLE.find(([min]) => scaled >= min)![1];
}

/** Làm tròn band theo quy tắc IELTS: .25 lên .5, .75 lên 1.0 */
export function roundBand(x: number): number {
  const f = x - Math.floor(x);
  return Math.floor(x) + (f < 0.25 ? 0 : f < 0.75 ? 0.5 : 1);
}
export function overallBand(bands: number[]): number | null {
  const b = bands.filter((x) => typeof x === "number" && !Number.isNaN(x));
  if (b.length === 0) return null;
  return roundBand(b.reduce((s, x) => s + x, 0) / b.length);
}

export function normalizeAnswer(s: string, ignoreArticles = true): string {
  let t = (s ?? "").toLowerCase().trim().replace(/[.,;:!?"“”]/g, "").replace(/\s+/g, " ");
  if (ignoreArticles) t = t.replace(/^(the|a|an) /, "");
  return t;
}
export function countWords(s: string): number {
  return (s.match(/[A-Za-z0-9'’-]+/g) || []).length;
}
export const fmtBand = (b: number | null | undefined) => (b == null ? "—" : b.toFixed(1));

/* ---------- kiểu dữ liệu nội dung ---------- */
export type Question = {
  id: string;
  type: "tfng" | "ynng" | "mcq" | "completion" | "matching" | "headings";
  prompt: string;
  options?: string[]; // mcq/matching/headings: "A. ..." ; đáp án là chữ cái
  accepted: string[]; // các đáp án tương đương
  wordLimit?: number;
  explanation: string;
  evidence?: number; // chỉ số đoạn/câu bằng chứng trong passage hoặc transcript
};
export type ReadingBody = { instructions?: string; passage: string[]; questions: Question[] };
export type ListeningBody = { instructions?: string; audioUrl?: string; transcript: string[]; questions: Question[] };
export type WritingBody = { task: 1 | 2; prompt: string; data?: string[]; minWords: number; minutes: number };
export type SpeakingBody = {
  part: 1 | 2 | 3;
  questions: string[];
  cue?: { topic: string; bullets: string[]; explain: string };
  prepSec: number;
  speakSec: number;
};
export type LessonBody = { markdown: string };
export type MockBody = { sections: string[]; minutes: number };

/** Bỏ đáp án trước khi gửi xuống trình duyệt */
export function publicQuestions(qs: Question[]) {
  return qs.map(({ accepted, explanation, evidence, ...q }) => q);
}

/** Chấm một câu có đáp án xác định, chấp nhận các đáp án tương đương. */
export function gradeQuestion(q: Question, given: string): boolean {
  const g = q.type === "completion" ? normalizeAnswer(given) : (given ?? "").trim().toUpperCase();
  const acc = q.accepted.map((a) => (q.type === "completion" ? normalizeAnswer(a) : a.trim().toUpperCase()));
  let ok = acc.includes(g);
  if (ok && q.type === "completion" && q.wordLimit && countWords(given) > q.wordLimit) ok = false;
  return ok;
}
