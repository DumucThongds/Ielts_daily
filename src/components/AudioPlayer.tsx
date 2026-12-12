"use client";
import { useEffect, useRef, useState } from "react";
import { getTtsScript } from "@/app/actions";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Trình phát audio có tua, âm lượng, tốc độ, phím tắt. Chế độ thi khóa tua và tốc độ.
 *  Nếu bài chưa có file audio: cho mở file MP3/WAV trên máy hoặc nghe giọng đọc máy. */
export function AudioPlayer({ contentId, src, locked }: { contentId: string; src?: string; locked?: boolean }) {
  const au = useRef<HTMLAudioElement>(null);
  const [url, setUrl] = useState(src ?? "");
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [d, setD] = useState(0);
  const [tts, setTts] = useState<"idle" | "speaking">("idle");
  const [rate, setRate] = useState(1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) || !au.current || !url) return;
      if (e.code === "Space") { e.preventDefault(); au.current.paused ? au.current.play() : au.current.pause(); }
      if (!locked && e.key === "ArrowLeft") au.current.currentTime -= 5;
      if (!locked && e.key === "ArrowRight") au.current.currentTime += 5;
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); window.speechSynthesis?.cancel(); };
  }, [url, locked]);

  const speak = async () => {
    if (tts === "speaking") { speechSynthesis.cancel(); setTts("idle"); return; }
    const lines = await getTtsScript(contentId);
    if (!lines.length || !("speechSynthesis" in window)) return;
    setTts("speaking");
    lines.forEach((l, i) => {
      const u = new SpeechSynthesisUtterance(l.replace(/^(\w+):/, "$1 says:"));
      u.lang = "en-GB"; u.rate = rate * 0.95;
      if (i === lines.length - 1) u.onend = () => setTts("idle");
      speechSynthesis.speak(u);
    });
  };

  return (
    <div className="player" role="group" aria-label="Trình phát audio">
      <audio ref={au} src={url || undefined} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setD(e.currentTarget.duration)} />
      {!src && (
        <div className="grid" style={{ gap: 8 }}>
          <p className="note" style={{ margin: 0 }}>Bài này chưa có file audio. Bạn có thể nghe giọng đọc máy, hoặc mở file MP3/WAV trên máy.</p>
          <div className="row">
            <button type="button" className="btn alt" onClick={speak}>{tts === "speaking" ? "Dừng giọng đọc" : "Nghe giọng đọc máy"}</button>
            <label className="btn alt" htmlFor={`f-${contentId}`}>Mở file MP3/WAV</label>
            <input id={`f-${contentId}`} type="file" accept="audio/mpeg,audio/wav,audio/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) setUrl(URL.createObjectURL(f)); }} />
          </div>
        </div>
      )}
      {url && (
        <>
          <div className="ctl">
            {!locked && <button type="button" aria-label="Lùi 5 giây" onClick={() => { au.current!.currentTime -= 5; }}>−5s</button>}
            <button type="button" aria-label={playing ? "Tạm dừng" : "Phát"} onClick={() => (au.current!.paused ? au.current!.play() : au.current!.pause())}>{playing ? "❚❚" : "▶"}</button>
            {!locked && <button type="button" aria-label="Tới 5 giây" onClick={() => { au.current!.currentTime += 5; }}>+5s</button>}
            <span className="timer" style={{ fontSize: 16 }}>{fmt(t)} / {fmt(d || 0)}</span>
          </div>
          <input type="range" aria-label="Vị trí phát" min={0} max={d || 0} step={0.1} value={t} disabled={locked}
            onChange={(e) => { au.current!.currentTime = Number(e.target.value); }} />
          <div className="row">
            <label className="note" htmlFor={`v-${contentId}`}>Âm lượng</label>
            <input id={`v-${contentId}`} type="range" min={0} max={1} step={0.05} defaultValue={1} onChange={(e) => { au.current!.volume = Number(e.target.value); }} />
            {!locked && <>
              <label className="note" htmlFor={`r-${contentId}`}>Tốc độ</label>
              <select id={`r-${contentId}`} value={rate} onChange={(e) => { const r = Number(e.target.value); setRate(r); au.current!.playbackRate = r; }}>
                {[0.75, 0.9, 1, 1.1, 1.25].map((r) => <option key={r} value={r}>{r}x</option>)}
              </select>
            </>}
          </div>
        </>
      )}
      <p className="note" style={{ margin: 0 }}>{locked ? "Chế độ thi: chỉ nghe một lần, không tua, không đổi tốc độ." : "Phím tắt: Space phát/dừng, ← → tua 5 giây."}</p>
    </div>
  );
}
