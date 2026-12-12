import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

export const aiEnabled = () => !!process.env.ANTHROPIC_API_KEY;
export const AI_MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";

const Issue = z.object({
  quote: z.string().describe("Trích nguyên văn từ bài của người học"),
  problem: z.string().describe("Lỗi là gì, viết bằng tiếng Việt"),
  fix: z.string().describe("Cách sửa, bằng tiếng Anh"),
  tag: z.string().describe("Nhãn lỗi ngắn bằng tiếng Việt, ví dụ: Hòa hợp chủ ngữ - động từ"),
});
const Criterion = z.object({ band: z.number(), strengths: z.string(), improvements: z.string(), issues: z.array(Issue) });

const WritingResult = z.object({
  criteria: z.object({ TR: Criterion, CC: Criterion, LR: Criterion, GRA: Criterion }),
  revised_text: z.string().describe("Bài viết đã sửa, giữ ý của người học, sửa lỗi và nâng nhẹ từ vựng"),
  next_lessons: z.array(z.string()).describe("2-3 gợi ý bài học tiếp theo, tiếng Việt"),
});
export type WritingAI = z.infer<typeof WritingResult>;

const SpeakingResult = z.object({
  criteria: z.object({ FC: Criterion, LR: Criterion, GRA: Criterion }),
  improved_answer: z.string().describe("Một phiên bản câu trả lời mẫu cải thiện dựa trên ý của người học"),
  next_lessons: z.array(z.string()),
});
export type SpeakingAI = z.infer<typeof SpeakingResult>;

const SYSTEM = `Bạn là giám khảo IELTS giàu kinh nghiệm, chấm theo band descriptors công khai của IELTS.
Chấm nghiêm túc, không nâng điểm. Band mỗi tiêu chí là bội số 0.5 từ 0 đến 9.
Mọi nhận xét bằng tiếng Việt, mọi trích dẫn phải là nguyên văn trong bài.
Đây là điểm ước tính tham khảo, không phải điểm chính thức.`;

const client = () => new Anthropic();

export async function scoreWriting(task: 1 | 2, prompt: string, text: string): Promise<WritingAI | null> {
  const res = await client().messages.parse({
    model: AI_MODEL,
    max_tokens: 16000,
    output_config: { effort: "medium", format: zodOutputFormat(WritingResult) },
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: `Chấm bài IELTS Writing Task ${task}. Tiêu chí 1 là ${task === 1 ? "Task Achievement" : "Task Response"} (dùng khóa TR).
Mỗi tiêu chí liệt kê tối đa 4 lỗi quan trọng nhất.

<de_bai>${prompt}</de_bai>
<bai_lam>${text}</bai_lam>`,
      },
    ],
  });
  if (res.stop_reason === "refusal") return null;
  return res.parsed_output ?? null;
}

export async function scoreSpeaking(part: number, questions: string, transcript: string): Promise<SpeakingAI | null> {
  const res = await client().messages.parse({
    model: AI_MODEL,
    max_tokens: 16000,
    output_config: { effort: "medium", format: zodOutputFormat(SpeakingResult) },
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: `Chấm IELTS Speaking Part ${part} dựa trên transcript (do nhận dạng giọng nói tạo ra, có thể có lỗi nhận dạng; đừng trừ điểm vì lỗi chính tả).
Chỉ chấm Fluency and Coherence (FC), Lexical Resource (LR), Grammatical Range and Accuracy (GRA). Không chấm Pronunciation vì không nghe được âm thanh.

<cau_hoi>${questions}</cau_hoi>
<transcript>${transcript}</transcript>`,
      },
    ],
  });
  if (res.stop_reason === "refusal") return null;
  return res.parsed_output ?? null;
}
