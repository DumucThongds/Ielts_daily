
import { pgTable, text, timestamp, boolean, index, integer, real, jsonb, date, serial, primaryKey } from "drizzle-orm/pg-core";

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);


/* ---------------- Ứng dụng IELTS ---------------- */

export const profile = pgTable("learner_profile", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  startBand: real("start_band").notNull().default(5.5),
  targetBand: real("target_band").notNull().default(7),
  examDate: date("exam_date"),
  minutesPerDay: integer("minutes_per_day").notNull().default(75),
  reminderTime: text("reminder_time"),
  planStart: date("plan_start").notNull(),
  autoRebalance: boolean("auto_rebalance").notNull().default(true),
  role: text("role").notNull().default("learner"), // learner | teacher | admin
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const planProgress = pgTable(
  "plan_progress",
  {
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    week: integer("week").notNull(),
    day: integer("day").notNull(),
    done: boolean("done").notNull().default(false),
    itemsDone: jsonb("items_done").$type<number[]>().notNull().default([]),
    note: text("note"),
    completedAt: timestamp("completed_at"),
  },
  (t) => [primaryKey({ columns: [t.userId, t.week, t.day] })],
);

/** Bài học, bài luyện, đề thi thử. Nội dung chi tiết nằm trong body (jsonb). */
export const contentItem = pgTable("content_item", {
  id: text("id").primaryKey(),
  kind: text("kind").notNull(), // lesson | practice | mock
  skill: text("skill").notNull(), // L | R | W | S | ALL
  questionType: text("question_type").notNull(),
  topic: text("topic").notNull(),
  difficulty: integer("difficulty").notNull().default(3),
  estMinutes: integer("est_minutes").notNull().default(15),
  weeks: jsonb("weeks").$type<number[]>().notNull().default([]),
  title: text("title").notNull(),
  body: jsonb("body").notNull(),
  // nguồn gốc và quyền sử dụng
  sourceType: text("source_type").notNull().default("original"), // original | licensed | public_domain | cc_by
  sourceName: text("source_name").notNull().default("Đội biên soạn nội bộ"),
  sourceUrl: text("source_url"),
  referenceDate: date("reference_date"),
  licenseStatus: text("license_status").notNull().default("allowed"), // allowed | pending | blocked
  licenseNote: text("license_note"),
  author: text("author"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const attempt = pgTable(
  "attempt",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    contentId: text("content_id").notNull(),
    skill: text("skill").notNull(),
    mode: text("mode").notNull().default("practice"), // practice | mock | placement
    mockId: text("mock_id"),
    answers: jsonb("answers"),
    text: text("text"), // bài viết Writing hoặc transcript Speaking
    wordCount: integer("word_count"),
    audioUrl: text("audio_url"),
    timeSpentSec: integer("time_spent_sec").notNull().default(0),
    submittedAt: timestamp("submitted_at").defaultNow().notNull(),
  },
  (t) => [index("attempt_user_idx").on(t.userId)],
);

/** Một lần làm bài có thể có nhiều điểm: tự động, AI ước tính, tự chấm, giáo viên. */
export const score = pgTable(
  "score",
  {
    id: serial("id").primaryKey(),
    attemptId: integer("attempt_id").notNull().references(() => attempt.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull(),
    skill: text("skill").notNull(),
    band: real("band").notNull(),
    rawCorrect: integer("raw_correct"),
    rawTotal: integer("raw_total"),
    criteria: jsonb("criteria").$type<Record<string, number>>(),
    feedback: jsonb("feedback"),
    source: text("source").notNull(), // auto | ai_estimate | self | teacher
    model: text("model"),
    createdBy: text("created_by"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("score_user_idx").on(t.userId)],
);

export const draft = pgTable(
  "draft",
  {
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    contentId: text("content_id").notNull(),
    text: text("text").notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.contentId] })],
);

export const errorLog = pgTable(
  "error_log",
  {
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    tag: text("tag").notNull(),
    skill: text("skill").notNull(),
    label: text("label").notNull(),
    count: integer("count").notNull().default(1),
    example: text("example"),
    lastSeen: timestamp("last_seen").defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.tag] })],
);

export const dailyActivity = pgTable(
  "daily_activity",
  {
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
    minutes: integer("minutes").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.userId, t.day] })],
);
