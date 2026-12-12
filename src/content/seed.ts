/**
 * Bộ nội dung mẫu do đội ngũ website tự biên soạn theo định dạng IELTS.
 * KHÔNG phải đề thi IELTS chính thức. Mọi mục đều có nguồn và trạng thái quyền sử dụng.
 */
import type { LessonBody, ListeningBody, MockBody, ReadingBody, SpeakingBody, WritingBody } from "@/lib/ielts";

type Seed = {
  id: string; kind: "lesson" | "practice" | "mock"; skill: string; questionType: string; topic: string;
  difficulty: number; estMinutes: number; weeks: number[]; title: string;
  body: LessonBody | ReadingBody | ListeningBody | WritingBody | SpeakingBody | MockBody;
};

const L = (id: string, skill: string, questionType: string, weeks: number[], title: string, markdown: string): Seed =>
  ({ id, kind: "lesson", skill, questionType, topic: "Kỹ năng làm bài", difficulty: 2, estMinutes: 10, weeks, title, body: { markdown } });

export const SEED: Seed[] = [
  /* ---------------- BÀI GIẢNG ---------------- */
  L("lesson-l-form", "L", "completion", [1, 2], "Form completion: chính tả số, tên và đơn vị", `## Mục tiêu
Không mất điểm ở các câu dễ của Section 1.

## Kỹ thuật
- Đọc trước câu hỏi, đoán **loại từ** cần điền: số, tên riêng, danh từ số nhiều.
- Chú ý giới hạn: "NO MORE THAN TWO WORDS AND/OR A NUMBER". Viết quá số từ là sai.
- Tên riêng thường được **đánh vần**: luyện bảng chữ cái, đặc biệt A/E/I, G/J, V/W.
- Số điện thoại: "double five" = 55, "oh" = 0.
- Danh từ đếm được thường ở dạng **số nhiều**: thiếu -s là sai.

## Lỗi hay gặp
- Ghi đáp án đầu tiên nghe được, trong khi người nói **sửa lại** ngay sau đó ("…on Monday, sorry, Tuesday").
- Viết sai chính tả từ quen: accommodation, necessary, Wednesday.`),
  L("lesson-l-mcq", "L", "mcq", [3, 4], "Multiple choice: nhận diện bẫy distractor", `## Mục tiêu
Chọn đúng khi cả ba phương án đều được nhắc tới.

## Kỹ thuật
- Gạch chân điểm khác nhau giữa các phương án, không chỉ từ khóa chung.
- Bẫy phổ biến: phương án được nhắc nhưng bị **phủ định** ("we thought about the museum, but…").
- Đáp án thường được **diễn đạt lại** bằng từ đồng nghĩa, ít khi trùng nguyên văn.
- Nghe hết ý trước khi chọn: thông tin quyết định thường đến sau từ nối *but, actually, in the end*.`),
  L("lesson-r-skim", "R", "skimming", [1], "Skimming và scanning", `## Mục tiêu
Đọc 700–900 từ trong 20 phút mà vẫn trả lời chính xác.

## Kỹ thuật
- **Skim** 2 phút: đọc câu đầu mỗi đoạn để nắm bố cục.
- **Scan** khi tìm tên, số, năm: mắt lướt tìm hình dạng của từ.
- Ghi chú bên lề ý chính của từng đoạn (3–5 từ).
- Câu hỏi completion và TFNG thường đi **theo thứ tự** bài đọc; matching thì không.`),
  L("lesson-r-tfng", "R", "tfng", [3], "True/False/Not Given: phân biệt False và Not Given", `## Quy tắc
- **TRUE**: bài đọc nói đúng ý đó (thường bằng từ đồng nghĩa).
- **FALSE**: bài đọc nói điều **ngược lại**.
- **NOT GIVEN**: bài đọc **không nói** đủ để kết luận.

## Cách làm
1. Gạch chân từ khóa và **từ hạn định** trong câu hỏi: all, only, always, most, never.
2. Tìm đoạn tương ứng, đọc kỹ 2–3 câu quanh đó.
3. Hỏi: bài có nói điều trái ngược không? Có → FALSE. Không nhắc tới → NOT GIVEN.

## Bẫy
Đừng dùng hiểu biết bên ngoài. "Honey from cities tastes better" có thể đúng ngoài đời, nhưng bài không nói thì là NOT GIVEN.`),
  L("lesson-r-headings", "R", "headings", [5], "Matching Headings", `## Kỹ thuật
- Làm Headings **trước** các dạng khác cho cùng bài đọc: nó giúp hiểu cấu trúc.
- Đọc câu đầu và câu cuối mỗi đoạn; tìm **ý chính**, không phải chi tiết.
- Loại các heading chỉ khớp một chi tiết nhỏ.
- Danh sách heading luôn **nhiều hơn** số đoạn.`),
  L("lesson-w-criteria", "W", "criteria", [1, 2], "Bốn tiêu chí chấm Writing", `## Task Achievement / Task Response
Trả lời **đủ mọi phần** của đề, có quan điểm rõ (Task 2) hoặc overview (Task 1).

## Coherence and Cohesion
Mỗi đoạn một ý chính, có câu chủ đề; từ nối đa dạng nhưng không lạm dụng.

## Lexical Resource
Từ vựng chính xác theo chủ đề, collocation tự nhiên, ít lỗi chính tả.

## Grammatical Range and Accuracy
Kết hợp câu đơn và câu phức; band 7 cần **phần lớn câu không lỗi**.

## Mẹo nâng band 5.5 → 6.5
- Viết **thesis** rõ ở mở bài và nhắc lại ở kết bài.
- Mỗi thân bài: ý chính → giải thích → ví dụ cụ thể.
- Dành 3 phút cuối kiểm tra hòa hợp chủ ngữ – động từ và mạo từ.`),
  L("lesson-w-task2", "W", "task2", [2, 3], "Task 2: dàn ý 4 đoạn", `## Dàn ý
1. **Mở bài** (2 câu): diễn đạt lại đề + thesis.
2. **Thân bài 1**: lý do chính thứ nhất + giải thích + ví dụ.
3. **Thân bài 2**: lý do thứ hai hoặc phía đối lập.
4. **Kết bài** (1–2 câu): tóm tắt quan điểm.

## Thời gian 40 phút
5 phút lập dàn ý · 30 phút viết · 5 phút kiểm tra.`),
  L("lesson-w-task1", "W", "task1", [4], "Task 1: overview cho biểu đồ và bảng", `## Overview là gì
2 câu nêu **xu hướng chính** hoặc **so sánh nổi bật nhất**, không có số liệu chi tiết.

## Cấu trúc 4 đoạn
Mở bài (diễn đạt lại đề) · Overview · Chi tiết nhóm 1 · Chi tiết nhóm 2.

## Ngôn ngữ
rose sharply, remained stable, peaked at, accounted for, compared with.`),
  L("lesson-s-criteria", "S", "criteria", [1], "Bốn tiêu chí chấm Speaking", `## Fluency and Coherence
Nói dài, ít ngập ngừng, ý nối với nhau bằng từ nối tự nhiên.

## Lexical Resource
Từ vựng phù hợp chủ đề, biết diễn đạt lại khi bí từ.

## Grammatical Range and Accuracy
Dùng cả câu phức, thì đa dạng, ít lỗi.

## Pronunciation
Dễ hiểu, trọng âm và ngữ điệu đúng, âm cuối rõ.`),
  L("lesson-s-part2", "S", "part2", [3, 4], "Part 2: dùng 1 phút chuẩn bị hiệu quả", `## Ghi chú 1 phút
Ghi 4–6 từ khóa theo các gạch đầu dòng của cue card, không viết câu.

## Khung kể chuyện 2 phút
Bối cảnh → chi tiết (ai, khi nào, ở đâu) → một khoảnh khắc cụ thể → cảm nghĩ, vì sao.

## Khi bí ý
Kể thêm một ví dụ cụ thể hoặc so sánh với hiện tại. Đừng dừng trước khi giám khảo ngắt.`),

  /* ---------------- READING ---------------- */
  {
    id: "r-urban-bees", kind: "practice", skill: "R", questionType: "tfng", topic: "Môi trường", difficulty: 3, estMinutes: 20, weeks: [1, 3],
    title: "Urban beekeeping",
    body: {
      instructions: "Questions 1–3: TRUE / FALSE / NOT GIVEN. Questions 4–5: NO MORE THAN TWO WORDS. Question 6: choose A, B or C.",
      passage: [
        "Urban beekeeping has grown quickly in many European and Asian cities over the last two decades.",
        "Supporters argue that rooftop hives help pollinate city gardens and connect residents with nature.",
        "However, some ecologists warn that too many honeybee colonies may compete with wild bees for limited flowers.",
        "A study in one large city found that the number of hives tripled between 2010 and 2020, while flower cover in parks stayed roughly the same.",
        "City councils have responded in different ways.",
        "Some now require beekeepers to register their hives, and a few offer free training courses for beginners.",
        "Researchers recommend planting more native flowers rather than simply adding more hives.",
      ],
      questions: [
        { id: "1", type: "tfng", prompt: "Urban beekeeping has become more popular in some cities.", accepted: ["TRUE"], explanation: "“has grown quickly” = trở nên phổ biến hơn.", evidence: 0 },
        { id: "2", type: "tfng", prompt: "All ecologists support rooftop hives.", accepted: ["FALSE"], explanation: "“some ecologists warn…” trái ngược với “All ecologists support”.", evidence: 2 },
        { id: "3", type: "tfng", prompt: "Honey from city hives tastes better than honey from the countryside.", accepted: ["NOT GIVEN"], explanation: "Bài không nói gì về vị mật ong." },
        { id: "4", type: "completion", prompt: "Between 2010 and 2020 the number of hives in one city ___.", accepted: ["tripled"], wordLimit: 2, explanation: "“the number of hives tripled”.", evidence: 3 },
        { id: "5", type: "completion", prompt: "Some councils offer free ___ for new beekeepers.", accepted: ["training courses", "training", "training course"], wordLimit: 2, explanation: "“free training courses for beginners”. Chấp nhận “training”.", evidence: 5 },
        { id: "6", type: "mcq", prompt: "What do researchers recommend?", options: ["A. Banning rooftop hives", "B. Planting more native flowers", "C. Registering wild bees"], accepted: ["B"], explanation: "“Researchers recommend planting more native flowers”.", evidence: 6 },
      ],
    },
  },
  {
    id: "r-four-day-week", kind: "practice", skill: "R", questionType: "ynng", topic: "Xã hội", difficulty: 4, estMinutes: 20, weeks: [4, 5],
    title: "The four-day working week",
    body: {
      instructions: "Questions 1–4: Does the writer agree? YES / NO / NOT GIVEN. Questions 5–6: choose the correct heading for each paragraph.",
      passage: [
        "A. Trials of a four-day working week have spread from small technology firms to hospitals, schools and local governments. In most trials, staff keep their full salary while working around thirty-two hours.",
        "B. In my view, the strongest argument for the shorter week is not happiness but productivity. Teams in several trials completed the same amount of work, largely because they cut unnecessary meetings.",
        "C. Critics point out that not every job can be compressed. A nurse cannot treat five days of patients in four, and customer services still need to answer calls on Fridays. I believe these objections are reasonable, but they call for flexible rotas rather than abandoning the idea.",
        "D. The policy also has hidden costs. Managers in some trials reported spending more time planning schedules, and a few employees said that longer working days left them more tired.",
      ],
      questions: [
        { id: "1", type: "ynng", prompt: "Productivity is a stronger reason for the four-day week than employee happiness.", accepted: ["YES"], explanation: "“the strongest argument … is not happiness but productivity”.", evidence: 1 },
        { id: "2", type: "ynng", prompt: "Jobs such as nursing make the four-day week impossible to introduce.", accepted: ["NO"], explanation: "Tác giả cho rằng cần lịch xoay ca linh hoạt, không phải bỏ ý tưởng.", evidence: 2 },
        { id: "3", type: "ynng", prompt: "Governments should pay companies to try a four-day week.", accepted: ["NOT GIVEN"], explanation: "Tác giả không nói về trợ cấp của chính phủ." },
        { id: "4", type: "ynng", prompt: "Fewer meetings helped teams finish the same work.", accepted: ["YES"], explanation: "“largely because they cut unnecessary meetings”.", evidence: 1 },
        { id: "5", type: "headings", prompt: "Paragraph C", options: ["i. Unexpected disadvantages", "ii. A solution for jobs that are hard to shorten", "iii. Where trials have taken place", "iv. Higher salaries for staff"], accepted: ["ii"], explanation: "Đoạn C nêu phản đối và đề xuất lịch xoay ca linh hoạt.", evidence: 2 },
        { id: "6", type: "headings", prompt: "Paragraph D", options: ["i. Unexpected disadvantages", "ii. A solution for jobs that are hard to shorten", "iii. Where trials have taken place", "iv. Higher salaries for staff"], accepted: ["i"], explanation: "“hidden costs” = những bất lợi không lường trước.", evidence: 3 },
      ],
    },
  },
  {
    id: "r-night-trains", kind: "practice", skill: "R", questionType: "completion", topic: "Du lịch", difficulty: 3, estMinutes: 20, weeks: [5, 6],
    title: "The return of night trains",
    body: {
      instructions: "Complete the summary. Use NO MORE THAN TWO WORDS from the passage for each answer.",
      passage: [
        "Night trains were once a common way to cross Europe, but many routes closed in the early 2000s as cheap flights became popular.",
        "Since 2020, several operators have reopened overnight services, often using modern sleeping cars with private cabins.",
        "Travellers say the main attraction is arriving in a city centre in the morning without the stress of airport security.",
        "Environmental concerns have also played a role, since a train journey usually produces far less carbon than the same trip by plane.",
        "However, ticket prices remain high because sleeping cars carry fewer passengers than ordinary carriages.",
      ],
      questions: [
        { id: "1", type: "completion", prompt: "Many night routes closed because of the growth of ___.", accepted: ["cheap flights"], wordLimit: 2, explanation: "“as cheap flights became popular”.", evidence: 0 },
        { id: "2", type: "completion", prompt: "New services often offer modern sleeping cars with ___.", accepted: ["private cabins"], wordLimit: 2, explanation: "“modern sleeping cars with private cabins”.", evidence: 1 },
        { id: "3", type: "completion", prompt: "Passengers like avoiding the stress of ___.", accepted: ["airport security"], wordLimit: 2, explanation: "“without the stress of airport security”.", evidence: 2 },
        { id: "4", type: "completion", prompt: "Trains usually produce less ___ than planes.", accepted: ["carbon"], wordLimit: 2, explanation: "“produces far less carbon”.", evidence: 3 },
        { id: "5", type: "mcq", prompt: "Why are tickets expensive?", options: ["A. Fuel costs have risen", "B. Sleeping cars hold fewer people", "C. Operators pay airport fees"], accepted: ["B"], explanation: "“sleeping cars carry fewer passengers”.", evidence: 4 },
      ],
    },
  },

  /* ---------------- LISTENING ---------------- */
  {
    id: "l-riverside-park", kind: "practice", skill: "L", questionType: "completion", topic: "Đời sống", difficulty: 2, estMinutes: 15, weeks: [1, 2],
    title: "Section 1: Riverside Park visitor information",
    body: {
      instructions: "Complete the notes. Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.",
      transcript: [
        "Good morning and welcome to Riverside Park. We open the doors at nine every morning, and the visitor centre is the first building on your left.",
        "Inside you'll find the café, right beside the gift shop.",
        "If you'd like to explore further, bikes are available for twelve pounds for the whole day.",
        "Please note the lake path is closed every Tuesday for maintenance.",
        "Entry is free for children under five, and the last boat tour leaves at half past four.",
      ],
      questions: [
        { id: "1", type: "completion", prompt: "The visitor centre opens at ___ a.m.", accepted: ["9", "9.00", "nine", "9:00"], wordLimit: 2, explanation: "“we open the doors at nine”.", evidence: 0 },
        { id: "2", type: "completion", prompt: "The café is next to the ___.", accepted: ["gift shop"], wordLimit: 2, explanation: "“right beside the gift shop”.", evidence: 1 },
        { id: "3", type: "completion", prompt: "Bike hire costs £___ per day.", accepted: ["12", "twelve"], wordLimit: 2, explanation: "“twelve pounds for the whole day”.", evidence: 2 },
        { id: "4", type: "completion", prompt: "The lake path is closed on ___.", accepted: ["tuesdays", "tuesday"], wordLimit: 2, explanation: "“closed every Tuesday”. Chấp nhận Tuesday/Tuesdays.", evidence: 3 },
        { id: "5", type: "completion", prompt: "The last boat tour leaves at ___.", accepted: ["4.30", "4:30", "half past four", "4.30 pm", "4:30 pm"], wordLimit: 2, explanation: "“half past four” = 4.30.", evidence: 4 },
      ],
    },
  },
  {
    id: "l-library-tour", kind: "practice", skill: "L", questionType: "mcq", topic: "Giáo dục", difficulty: 3, estMinutes: 15, weeks: [2, 3],
    title: "Section 2: University library orientation",
    body: {
      instructions: "Choose the correct letter, A, B or C.",
      transcript: [
        "Welcome to the library orientation. Most students expect the quiet study rooms to be on the top floor, but in fact they're on the second floor, next to the journals.",
        "You can borrow up to eight books at a time. We used to allow ten, but too many books were returned late.",
        "Laptops can be borrowed from the help desk, not from the machines by the entrance, which are only for printing.",
        "Group study rooms must be booked online, and you can reserve them for a maximum of three hours.",
      ],
      questions: [
        { id: "1", type: "mcq", prompt: "Where are the quiet study rooms?", options: ["A. On the top floor", "B. On the second floor", "C. Next to the entrance"], accepted: ["B"], explanation: "Bẫy: “top floor” là điều sinh viên nghĩ, thực tế là “second floor”.", evidence: 0 },
        { id: "2", type: "mcq", prompt: "How many books can students borrow now?", options: ["A. Eight", "B. Ten", "C. Twelve"], accepted: ["A"], explanation: "“up to eight… We used to allow ten”.", evidence: 1 },
        { id: "3", type: "mcq", prompt: "Where can students get a laptop?", options: ["A. From machines by the entrance", "B. From the help desk", "C. From the journals section"], accepted: ["B"], explanation: "“Laptops can be borrowed from the help desk”.", evidence: 2 },
        { id: "4", type: "completion", prompt: "Group rooms can be booked for a maximum of ___ hours.", accepted: ["3", "three"], wordLimit: 1, explanation: "“a maximum of three hours”.", evidence: 3 },
      ],
    },
  },
  {
    id: "l-project-talk", kind: "practice", skill: "L", questionType: "matching", topic: "Giáo dục", difficulty: 4, estMinutes: 20, weeks: [4, 5, 6],
    title: "Section 3: Two students plan a research project",
    body: {
      instructions: "Who will do each task? Write A (Maya), B (Tom) or C (both).",
      transcript: [
        "Maya: So, Tom, shall I design the questionnaire? I did one last term. Tom: Good idea, you're better at that than me.",
        "Tom: I'll book the room for the interviews, since I know the department secretary.",
        "Maya: And the data analysis? Tom: Let's share that, it's the biggest job.",
        "Maya: I'm happy to write the introduction, but you should do the conclusion because you'll present it. Tom: Fine, I'll write the conclusion.",
      ],
      questions: [
        { id: "1", type: "matching", prompt: "Design the questionnaire", options: ["A. Maya", "B. Tom", "C. Both"], accepted: ["A"], explanation: "Maya đề nghị và Tom đồng ý.", evidence: 0 },
        { id: "2", type: "matching", prompt: "Book the interview room", options: ["A. Maya", "B. Tom", "C. Both"], accepted: ["B"], explanation: "“I'll book the room”.", evidence: 1 },
        { id: "3", type: "matching", prompt: "Analyse the data", options: ["A. Maya", "B. Tom", "C. Both"], accepted: ["C"], explanation: "“Let's share that”.", evidence: 2 },
        { id: "4", type: "matching", prompt: "Write the conclusion", options: ["A. Maya", "B. Tom", "C. Both"], accepted: ["B"], explanation: "Maya viết mở đầu, Tom viết kết luận.", evidence: 3 },
      ],
    },
  },

  /* ---------------- WRITING ---------------- */
  {
    id: "w2-online-learning", kind: "practice", skill: "W", questionType: "task2", topic: "Giáo dục", difficulty: 3, estMinutes: 40, weeks: [2, 3, 6],
    title: "Task 2 Opinion: online vs classroom learning",
    body: { task: 2, minWords: 250, minutes: 40, prompt: "Some people believe that studying online is more effective than studying in a traditional classroom. To what extent do you agree or disagree?" },
  },
  {
    id: "w2-city-country", kind: "practice", skill: "W", questionType: "task2", topic: "Xã hội", difficulty: 4, estMinutes: 40, weeks: [5, 7, 9],
    title: "Task 2 Discussion: young people moving to cities",
    body: { task: 2, minWords: 250, minutes: 40, prompt: "More and more young people are leaving rural areas to live in cities. Discuss the advantages and disadvantages of this trend and give your own opinion." },
  },
  {
    id: "w1-cycling-table", kind: "practice", skill: "W", questionType: "task1", topic: "Giao thông", difficulty: 3, estMinutes: 20, weeks: [4, 7, 8],
    title: "Task 1 Table: daily bicycle trips in three cities",
    body: {
      task: 1, minWords: 150, minutes: 20,
      prompt: "The table below shows the average number of bicycle trips per day in three cities in 2005, 2015 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. (Số liệu minh họa, tự biên soạn.)",
      data: ["City | 2005 | 2015 | 2025", "Northport | 12,000 | 25,000 | 61,000", "Eastvale | 30,000 | 28,000 | 26,000", "Westbury | 8,000 | 9,000 | 22,000"],
    },
  },

  /* ---------------- SPEAKING ---------------- */
  {
    id: "s1-hometown", kind: "practice", skill: "S", questionType: "part1", topic: "Đời sống", difficulty: 2, estMinutes: 5, weeks: [1, 2],
    title: "Part 1: Hometown",
    body: { part: 1, prepSec: 0, speakSec: 30, questions: ["Where is your hometown?", "What do you like most about it?", "Has it changed much in recent years?", "Would you like to live there in the future?"] },
  },
  {
    id: "s1-reading", kind: "practice", skill: "S", questionType: "part1", topic: "Sở thích", difficulty: 2, estMinutes: 5, weeks: [2, 3],
    title: "Part 1: Reading habits",
    body: { part: 1, prepSec: 0, speakSec: 30, questions: ["Do you enjoy reading?", "What kind of things do you usually read?", "Did you read a lot when you were a child?", "Do you prefer paper books or e-books?"] },
  },
  {
    id: "s2-relax-place", kind: "practice", skill: "S", questionType: "part2", topic: "Đời sống", difficulty: 3, estMinutes: 5, weeks: [3, 4],
    title: "Part 2: A place where you like to relax",
    body: { part: 2, prepSec: 60, speakSec: 120, questions: [], cue: { topic: "Describe a place where you like to relax.", bullets: ["where it is", "how often you go there", "what you do there"], explain: "and explain why it helps you relax." } },
  },
  {
    id: "s2-new-skill", kind: "practice", skill: "S", questionType: "part2", topic: "Giáo dục", difficulty: 3, estMinutes: 5, weeks: [4, 6],
    title: "Part 2: A skill you learned as an adult",
    body: { part: 2, prepSec: 60, speakSec: 120, questions: [], cue: { topic: "Describe a skill you learned as an adult.", bullets: ["what the skill is", "how you learned it", "how difficult it was"], explain: "and explain how this skill has helped you." } },
  },
  {
    id: "s3-relaxation", kind: "practice", skill: "S", questionType: "part3", topic: "Xã hội", difficulty: 4, estMinutes: 6, weeks: [5, 6, 9],
    title: "Part 3: Relaxation and modern life",
    body: { part: 3, prepSec: 0, speakSec: 60, questions: ["Why do many people find it hard to relax nowadays?", "Should employers do more to reduce stress at work?", "How might people relax differently in the future?"] },
  },

  /* ---------------- THI THỬ ---------------- */
  { id: "mock-placement", kind: "mock", skill: "ALL", questionType: "placement", topic: "Tổng hợp", difficulty: 3, estMinutes: 75, weeks: [1], title: "Kiểm tra đầu vào", body: { sections: ["l-riverside-park", "r-urban-bees", "w2-online-learning", "s1-hometown"], minutes: 75 } },
  { id: "mock-mini-1", kind: "mock", skill: "ALL", questionType: "mini", topic: "Tổng hợp", difficulty: 3, estMinutes: 75, weeks: [2], title: "Mini test 1", body: { sections: ["l-library-tour", "r-night-trains", "w1-cycling-table", "s2-relax-place"], minutes: 75 } },
  { id: "mock-1", kind: "mock", skill: "ALL", questionType: "mock", topic: "Tổng hợp", difficulty: 4, estMinutes: 120, weeks: [8, 10], title: "Mock 1", body: { sections: ["l-project-talk", "r-four-day-week", "w2-city-country", "s2-new-skill", "s3-relaxation"], minutes: 120 } },
];
