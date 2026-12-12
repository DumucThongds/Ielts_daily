// Tạo/cập nhật bảng trong database trước khi build. Bỏ qua nếu chưa có DATABASE_URL.
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("[migrate] Chưa có DATABASE_URL, bỏ qua bước tạo bảng.");
  process.exit(0);
}
const pool = new pg.Pool({ connectionString: url });
try {
  await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
  console.log("[migrate] Database đã sẵn sàng.");
} catch (e) {
  console.error("[migrate] Lỗi tạo bảng:", e.message);
  process.exit(1);
} finally {
  await pool.end();
}
