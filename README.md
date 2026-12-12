# IELTS 7.0 Lộ trình

Website luyện IELTS mỗi ngày cho người đang ở band khoảng 5.5, theo lộ trình 12 tuần, đăng nhập bằng **một tài khoản duy nhất** (tên + mật khẩu).
Band 7.0 là **mục tiêu học tập**, không phải cam kết kết quả. Mọi điểm AI đều là **ước tính tham khảo**.

**Công nghệ:** Next.js 16 · Neon Postgres + Drizzle ORM · Vercel Blob (ghi âm, file nghe) · Claude API (tùy chọn, chấm Writing/Speaking).
Tất cả chạy được trên gói miễn phí của Vercel (Hobby, chỉ dùng cá nhân, phi thương mại) và Neon (Free). Riêng chấm AI tính phí theo lượt dùng API.

**Đăng nhập:** tên và mật khẩu đặt bằng biến môi trường `APP_USERNAME` / `APP_PASSWORD` trên Vercel, **không nằm trong code**.
Phiên đăng nhập là cookie được ký bằng `SESSION_SECRET`, giữ 30 ngày. Tài khoản này có đủ quyền: học, quản trị nội dung, chấm bài.

---

## Deploy lên Vercel (khoảng 15 phút)

Bạn cần: tài khoản GitHub, Vercel, Neon.

### Bước 1. Đưa code lên GitHub
1. Giải nén file zip.
2. Vào https://github.com/new, tạo repo **Private** tên `ielts-daily`, không chọn thêm README.
3. Trên trang repo mới, bấm **uploading an existing file**, kéo toàn bộ nội dung thư mục đã giải nén vào (không kéo thư mục `node_modules` nếu có), bấm **Commit changes**.
   Nếu quen dùng git: `git init && git add . && git commit -m "init" && git remote add origin <url> && git push -u origin main`.

### Bước 2. Tạo database Neon
1. Vào https://console.neon.tech, tạo project mới, chọn region **Singapore (ap-southeast-1)** cho nhanh từ Việt Nam.
2. Bấm **Connect**, copy **Connection string** (dạng `postgresql://...neon.tech/neondb?sslmode=require`). Đây là `DATABASE_URL`.

Bảng dữ liệu được tạo tự động mỗi lần Vercel build (script `scripts/migrate.mjs`).
Nếu vì lý do nào đó bảng chưa có, mở **SQL Editor** trong Neon, dán toàn bộ file `drizzle/0000_init.sql` rồi bấm **Run**.

### Bước 3. Tạo dự án Vercel và đặt biến môi trường
1. Vào https://vercel.com/new, chọn **Import** repo `ielts-daily`. Framework tự nhận là Next.js.
2. Mở mục **Environment Variables**, thêm:
   - `DATABASE_URL` = chuỗi từ Neon
   - `APP_USERNAME` = tên đăng nhập, ví dụ `Admin` (không phân biệt hoa/thường khi đăng nhập)
   - `APP_PASSWORD` = mật khẩu của bạn (phân biệt hoa/thường)
   - `SESSION_SECRET` = chuỗi ngẫu nhiên ≥ 32 ký tự (tạo ở https://generate-secret.vercel.app/32 hoặc `openssl rand -base64 32`)
3. Bấm **Deploy**. Khi xong, mở địa chỉ Vercel cấp (ví dụ `https://ielts-daily.vercel.app`).

### Bước 4 (tùy chọn). Lưu ghi âm và file nghe
**Project → Storage → Create → Blob**, chọn quyền truy cập **Public**, kết nối với project.
Vercel tự thêm `BLOB_READ_WRITE_TOKEN`. Gói Hobby có 1 GB lưu trữ; ghi âm Speaking khoảng 0,25 MB/phút.
Lưu ý: file public truy cập được nếu ai đó có đường link (link có chuỗi ngẫu nhiên, khó đoán).
Không bật Blob thì vẫn ghi âm và nghe lại được, chỉ là file không được lưu lên server.

### Bước 5 (tùy chọn, có phí). Chấm AI cho Writing và Speaking
Tạo API key ở https://console.anthropic.com (Settings → API Keys), nạp credit, rồi thêm biến `ANTHROPIC_API_KEY`.
Mặc định dùng model `claude-opus-5-5`; đổi model bằng biến `ANTHROPIC_MODEL`.
Mỗi bài Writing tốn khoảng vài nghìn token. Không có key thì website dùng **tự chấm theo rubric**.

Sau khi thêm hoặc sửa biến ở bước 4–5: **Deployments → ⋯ → Redeploy**.

### Bước 6. Dùng thử
Mở website, nhập tên và mật khẩu, điền thiết lập ban đầu, làm bài kiểm tra đầu vào. Bộ nội dung mẫu tự nạp lần đầu.

### Đổi mật khẩu
**Settings → Environment Variables**, sửa `APP_PASSWORD`, rồi **Redeploy**.
Muốn đăng xuất mọi thiết bị đang đăng nhập thì đổi luôn `SESSION_SECRET`. Dữ liệu học không bị mất.

### Gỡ lỗi thường gặp
| Hiện tượng | Cách xử lý |
| --- | --- |
| Báo “Chưa cấu hình APP_USERNAME / APP_PASSWORD” | Thêm hai biến này trên Vercel rồi Redeploy |
| Đăng nhập báo lỗi 500 / “Thiếu SESSION_SECRET” | Thêm `SESSION_SECRET` dài ≥ 32 ký tự rồi Redeploy |
| Sai mật khẩu dù gõ đúng | Kiểm tra biến không có dấu cách thừa; mật khẩu phân biệt hoa/thường |
| Lỗi `relation "user" does not exist` | Chạy `drizzle/0000_init.sql` trong Neon SQL Editor |
| Speaking không ghi âm được | Cho phép micro trong trình duyệt; website phải chạy HTTPS (Vercel có sẵn) |
| Không tự chép lời khi nói | Nhận dạng giọng nói của trình duyệt chạy tốt nhất trên Chrome; trình duyệt khác thì gõ transcript |

---

## Chạy trên máy (cho lập trình viên)
```bash
npm install
cp .env.example .env.local   # điền các biến; DATABASE_URL có thể là Postgres local
npm run db:migrate
npm run dev                  # http://localhost:3000
```
`src/db/index.ts` tự dùng driver HTTP của Neon khi URL là Neon, và `pg` cho Postgres thường.

## Cấu trúc chính
| Đường dẫn | Nội dung |
| --- | --- |
| `src/app/(app)/dashboard` | Tổng quan: tiến độ 12 tuần, streak, giờ học, band ước tính, việc hôm nay |
| `src/app/(app)/plan` | Lộ trình 12 tuần, trang chi tiết từng ngày, đánh dấu hoàn thành, ghi chú |
| `src/app/(app)/skills/[skill]` | Khu vực Listening, Reading, Writing, Speaking |
| `src/app/(app)/practice/[id]` | Làm bài (Reading/Listening chấm tự động, Writing, Speaking) |
| `src/app/(app)/mock` | Thi thử từng phần và tổng hợp |
| `src/app/(app)/results` | Lịch sử, band theo tuần, sổ lỗi, báo cáo từng bài |
| `src/app/(app)/library` | Kho bài: tìm kiếm, lọc theo kỹ năng, dạng bài, chủ đề, độ khó |
| `src/app/(app)/admin` | Quản trị nội dung, nguồn, quyền sử dụng, file nghe; hàng đợi chấm bài |
| `src/lib/plan.ts` | Khung 12 tuần, công thức tăng thời lượng cho kỹ năng yếu |
| `src/lib/ielts.ts` | Quy đổi band, làm tròn overall, chấm đáp án tương đương |
| `src/lib/ai.ts` | Chấm Writing/Speaking bằng Claude (structured output) |
| `src/content/seed.ts` | Bộ nội dung mẫu tự biên soạn |
| `src/db/schema.ts` | Cấu trúc dữ liệu |

## Quy tắc chấm điểm
- **Tự động** (Listening, Reading): so với danh sách đáp án tương đương sau khi bỏ hoa/thường, dấu câu, mạo từ đầu; vượt giới hạn số từ là sai. Band quy đổi từ tỷ lệ đúng trên thang 40 câu theo bảng tham khảo trong `src/lib/ielts.ts`.
- **AI ước tính** (Writing 4 tiêu chí; Speaking FC, LR, GRA từ transcript). Pronunciation luôn do người học hoặc giáo viên chấm.
- **Tự chấm** theo rubric rút gọn (`src/lib/rubric.ts`).
- **Giáo viên** chấm trong mục Chấm bài; điểm giáo viên được ưu tiên hiển thị.
- Overall = trung bình 4 kỹ năng, làm tròn theo quy tắc IELTS (.25 lên .5, .75 lên 1.0).
- Lộ trình: kỹ năng có band thấp nhất được tăng 30% thời lượng, kỹ năng cao nhất giảm 20%, khi chênh lệch từ 0.5 band. Tắt được trong Hồ sơ.

## Định dạng nội dung (trang quản trị, trường JSON)
- **Reading:** `{ "instructions", "passage": ["đoạn 1", …], "questions": [ … ] }`
- **Listening:** `{ "instructions", "transcript": ["câu 1", …], "questions": [ … ] }` + file nghe tải lên ở ô bên trên. Không có file thì người học nghe giọng đọc máy.
- **Câu hỏi:** `{ "id": "1", "type": "tfng|ynng|mcq|completion|matching|headings", "prompt": "… ___ …", "options": ["A. …"], "accepted": ["đáp án", "cách viết tương đương"], "wordLimit": 2, "explanation": "…", "evidence": 0 }` — `evidence` là số thứ tự đoạn (bắt đầu từ 0) chứa bằng chứng.
- **Writing:** `{ "task": 1|2, "prompt", "data": ["cột | cột", …], "minWords", "minutes" }`
- **Speaking:** `{ "part": 1|2|3, "questions": [], "cue": { "topic", "bullets": [], "explain" }, "prepSec", "speakSec" }`
- **Bài giảng:** `{ "markdown": "## Tiêu đề\n- ý…" }`
- **Thi thử:** `{ "sections": ["mã bài 1", …], "minutes": 120 }`

## Bản quyền nội dung
Toàn bộ nội dung mẫu do website tự biên soạn theo định dạng IELTS và được ghi rõ “không phải đề thi chính thức”.
Mỗi nội dung lưu loại nguồn, tên nguồn, link, ngày tham chiếu và trạng thái quyền sử dụng; chỉ mục “Được phép” hiển thị cho người học.
Không đưa đề Cambridge hay đề thi thật có bản quyền vào nếu không có giấy phép.
