"use client";
import { useState } from "react";
import { upload } from "@vercel/blob/client";

export function AudioUpload({ initial }: { initial?: string }) {
  const [url, setUrl] = useState(initial ?? "");
  const [msg, setMsg] = useState("");
  return (
    <div className="field">
      <label htmlFor="audioUrl">File nghe (MP3/WAV) cho bài Listening</label>
      <input type="url" id="audioUrl" name="audioUrl" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://… hoặc tải lên bên dưới" />
      <input type="file" accept="audio/mpeg,audio/wav,audio/*" aria-label="Tải file audio lên" onChange={async (e) => {
        const f = e.target.files?.[0]; if (!f) return;
        setMsg("Đang tải lên…");
        try { const b = await upload(`listening/${f.name}`, f, { access: "public", handleUploadUrl: "/api/upload" }); setUrl(b.url); setMsg("Đã tải lên. Bấm Lưu để gắn vào bài."); }
        catch { setMsg("Tải lên thất bại. Kiểm tra BLOB_READ_WRITE_TOKEN."); }
      }} />
      {msg && <span className="note">{msg}</span>}
      {url && <audio controls src={url} style={{ width: "100%" }} />}
    </div>
  );
}
