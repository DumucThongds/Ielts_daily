// Tạo/cập nhật bảng trong database trước khi build. Bỏ qua nếu chưa có DATABASE_URL.
const raw = process.env.DATABASE_URL;
if (!raw) {
  console.log("[migrate] Chưa có DATABASE_URL, bỏ qua bước tạo bảng.");
  process.exit(0);
}
// Dọn các lỗi dán thường gặp: dấu nháy, tiền tố "psql", khoảng trắng.
const url = raw.trim().replace(/^psql\s+/, "").replace(/^['"]|['"]$/g, "");
const host = (() => { try { return new URL(url).host; } catch { return null; } })();
if (!host) {
  console.error("[migrate] DATABASE_URL không đúng định dạng postgresql://user:pass@host/db");
  process.exit(1);
}
if (url.includes("****")) {
  console.error("[migrate] DATABASE_URL đang chứa dấu ***: bạn đã copy chuỗi bị che mật khẩu. Trong Neon bấm Copy snippet (hoặc Show password) rồi dán lại.");
  process.exit(1);
}
const isNeon = /neon\.(tech|build)/.test(host);
console.log(`[migrate] Kết nối ${isNeon ? "Neon (HTTPS)" : "Postgres"} tới ${host}`);

const fail = (e) => {
  let c = e, msgs = [];
  while (c) { msgs.push(c.message || String(c)); c = c.cause; }
  console.error("[migrate] Lỗi tạo bảng:\n  " + msgs.join("\n  → "));
  if (/password authentication failed|authentication/i.test(msgs.join(" "))) console.error("[migrate] Gợi ý: sai mật khẩu trong DATABASE_URL. Copy lại từ Neon (Copy snippet).");
  process.exit(1);
};

try {
  if (isNeon) {
    const { neon } = await import("@neondatabase/serverless");
    const { drizzle } = await import("drizzle-orm/neon-http");
    const { migrate } = await import("drizzle-orm/neon-http/migrator");
    await migrate(drizzle(neon(url)), { migrationsFolder: "./drizzle" });
  } else {
    const pg = (await import("pg")).default;
    const { drizzle } = await import("drizzle-orm/node-postgres");
    const { migrate } = await import("drizzle-orm/node-postgres/migrator");
    const pool = new pg.Pool({ connectionString: url });
    try { await migrate(drizzle(pool), { migrationsFolder: "./drizzle" }); } finally { await pool.end(); }
  }
  console.log("[migrate] Database đã sẵn sàng.");
} catch (e) {
  fail(e);
}
