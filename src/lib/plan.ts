import type { Skill } from "./ielts";

export const PHASES = [
  { from: 1, to: 2, name: "Đánh giá đầu vào và củng cố nền tảng" },
  { from: 3, to: 5, name: "Luyện từng dạng câu hỏi" },
  { from: 6, to: 8, name: "Bài dài, độ chính xác, quản lý thời gian" },
  { from: 9, to: 10, name: "Luyện đề theo thời gian thật" },
  { from: 11, to: 12, name: "Thi thử, ôn điểm yếu, hoàn thiện chiến thuật" },
];

/** [chủ đề tuần, L, R, W, S] */
export const WEEKS: string[][] = [
  ["Kiểm tra đầu vào, lỗi nền tảng", "Form completion, chính tả số và tên", "Skimming, scanning, từ đồng nghĩa", "Cấu trúc câu, lỗi ngữ pháp hay gặp", "Part 1: trả lời mở rộng 2–3 câu"],
  ["Map/plan, multiple choice", "Section 2, map labelling", "Multiple choice, đọc câu hỏi trước", "Task 2: phân tích đề, dàn ý 4 đoạn", "Phát âm: trọng âm, âm cuối"],
  ["True/False/Not Given, Opinion essay", "Multiple choice, bẫy distractor", "True/False/Not Given", "Task 2 Opinion: mở bài, thesis", "Part 2: cue card, ghi chú 1 phút"],
  ["Matching, Task 1 biểu đồ", "Matching, Section 3", "Yes/No/Not Given, Matching information", "Task 1: line/bar chart, overview", "Part 2: kể chuyện có cấu trúc"],
  ["Headings, Summary, Part 3", "Section 4, note completion", "Matching Headings, Summary completion", "Task 2 Discussion, Problem–Solution", "Part 3: phát triển ý, ví dụ"],
  ["Bài dài, passage 20 phút", "Full section 1–2 liên tục", "1 passage trọn 20 phút", "Task 2 đủ 250+ từ trong 40 phút", "Part 2 → Part 3 liền mạch"],
  ["Section 3–4, process/map", "Full section 3–4, nghe ghi chú", "2 passage trong 40 phút", "Task 1 process/map, cohesion", "Từ vựng chủ đề: giáo dục, môi trường, công nghệ"],
  ["Full test từng kỹ năng, Mock 1", "Full test 30 phút", "Passage 3, câu suy luận", "Task 1 + Task 2 trong 60 phút", "Lưu loát, giảm ngập ngừng"],
  ["Đề thời gian thật, phân tích lỗi", "Full test, phân tích lỗi", "Full test 60 phút", "2 bài đầy đủ mỗi tuần + bản sửa", "Full speaking 11–14 phút"],
  ["Quản lý thời gian, Mock 2", "Full test tốc độ 1.0x, không tua", "Phân bổ 20/20/20 phút", "Sửa lỗi lặp lại từ sổ lỗi", "Full speaking + tự chấm rubric"],
  ["Ôn điểm yếu, Mock 3", "Ôn dạng sai nhiều nhất", "Ôn dạng sai nhiều nhất", "Viết lại bài cũ, so sánh band", "Ôn chủ đề yếu"],
  ["Chiến thuật ngày thi, Mock 4", "Chiến thuật ngày thi", "Chiến thuật ngày thi", "Checklist 5 phút cuối", "Chiến thuật Part 2 khi bí ý"],
];
export const MILESTONE: Record<number, string> = { 2: "Mini test 1", 5: "Mini test 2", 8: "Mock 1", 10: "Mock 2", 11: "Mock 3", 12: "Mock 4 + báo cáo cuối khóa" };
const IDX: Record<Skill, number> = { L: 1, R: 2, W: 3, S: 4 };
const NAME: Record<Skill, string> = { L: "Listening", R: "Reading", W: "Writing", S: "Speaking" };
const ORDER: [Skill, Skill][] = [["L", "R"], ["W", "S"], ["R", "L"], ["S", "W"], ["L", "W"], ["R", "S"]];

export type PlanItem = { skill: Skill | "X"; kind: "lesson" | "practice" | "review" | "mock"; label: string; minutes: number };
export type PlanDay = { week: number; day: number; objective: string; items: PlanItem[]; review: boolean };

/** Hệ số thời lượng theo kỹ năng; kỹ năng yếu được cộng tối đa 30%. */
export type Weights = Record<Skill, number>;
export const EVEN: Weights = { L: 1, R: 1, W: 1, S: 1 };

export function weightsFromBands(bands: Partial<Record<Skill, number>>): Weights {
  const entries = (Object.entries(bands) as [Skill, number][]).filter(([, b]) => typeof b === "number");
  if (entries.length < 4) return EVEN;
  entries.sort((a, b) => a[1] - b[1]);
  const [weak, wb] = entries[0];
  const [strong, sb] = entries[entries.length - 1];
  if (sb - wb < 0.5) return EVEN;
  return { ...EVEN, [weak]: 1.3, [strong]: 0.8 } as Weights;
}

export function planDay(week: number, day: number, minutesPerDay = 75, w: Weights = EVEN): PlanDay {
  const t = WEEKS[week - 1];
  const scale = minutesPerDay / 75;
  const m = (x: number, s: Skill | "X") => Math.max(5, Math.round((x * scale * (s === "X" ? 1 : w[s])) / 5) * 5);
  if (day === 7) {
    const ms = MILESTONE[week];
    return {
      week, day, review: true,
      objective: `Ôn tập tuần ${week}: xem lại sổ lỗi, làm lại câu sai${ms ? `, làm ${ms}` : ""}`,
      items: [
        { skill: "X", kind: "review", label: "Xem lại sổ lỗi tuần này", minutes: m(20, "X") },
        { skill: "X", kind: ms ? "mock" : "review", label: ms ?? "Làm lại các câu sai nhiều nhất", minutes: m(45, "X") },
        { skill: "X", kind: "review", label: "Ghi chú và đặt mục tiêu tuần sau", minutes: m(10, "X") },
      ],
    };
  }
  const [a, b] = ORDER[day - 1];
  const rest = (["L", "R", "W", "S"] as Skill[]).filter((x) => x !== a && x !== b);
  const c = rest[day % 2];
  return {
    week, day, review: false,
    objective: `${NAME[a]}: ${t[IDX[a]]}`,
    items: [
      { skill: a, kind: "lesson", label: `Bài giảng ngắn: ${t[IDX[a]]}`, minutes: m(10, a) },
      { skill: a, kind: "practice", label: `Luyện tập ${NAME[a]} có chấm điểm`, minutes: m(25, a) },
      { skill: b, kind: "practice", label: `Luyện ${NAME[b]}: ${t[IDX[b]]}`, minutes: m(15, b) },
      { skill: c, kind: "practice", label: `Luyện ngắn ${NAME[c]}`, minutes: m(15, c) },
      { skill: "X", kind: "review", label: "Xem lại lỗi và ghi chú", minutes: m(10, "X") },
    ],
  };
}

export function phaseOf(week: number) {
  return PHASES.find((p) => week >= p.from && week <= p.to)!;
}

/** Tuần/ngày hiện tại tính từ ngày bắt đầu (chuỗi YYYY-MM-DD) theo giờ Việt Nam */
export function todayVN(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
}
export function currentDay(planStart: string, today = todayVN()) {
  const diff = Math.floor((Date.parse(today) - Date.parse(planStart)) / 864e5);
  const idx = Math.min(Math.max(diff, 0), 83);
  return { week: Math.floor(idx / 7) + 1, day: (idx % 7) + 1, index: idx, finished: diff > 83 };
}
