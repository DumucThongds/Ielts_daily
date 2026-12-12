import { SOURCE_LABEL, SKILL_NAME } from "@/lib/ielts";

export function SourceTag({ source }: { source: string }) {
  return <span className={`tag ${source}`}>{SOURCE_LABEL[source] ?? source}</span>;
}
export function Sk({ k }: { k: string }) {
  return <span className={`sk ${k}`}>{k === "X" ? "Ôn" : SKILL_NAME[k] ?? k}</span>;
}
export function Head({ title, sub, right }: { title: string; sub?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="top">
      <div><h1>{title}</h1>{sub && <p className="sub">{sub}</p>}</div>
      {right}
    </div>
  );
}
export function LicenseNote({ c }: { c: { sourceType: string; sourceName: string; referenceDate: string | null; licenseStatus: string } }) {
  const t: Record<string, string> = { original: "Tự biên soạn", licensed: "Có giấy phép", public_domain: "Public domain", cc_by: "CC BY" };
  return <span className="tag" title={`Nguồn: ${c.sourceName}. Tham chiếu: ${c.referenceDate ?? "—"}`}>{t[c.sourceType] ?? c.sourceType} · không phải đề thi chính thức</span>;
}

/** Trình hiển thị Markdown tối giản cho bài giảng (##, -, 1., **đậm**). Nội dung được escape. */
export function Md({ text }: { text: string }) {
  const inline = (s: string) => s.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((p, i) =>
    p.startsWith("**") ? <b key={i}>{p.slice(2, -2)}</b> : p.startsWith("*") && p.length > 2 ? <em key={i}>{p.slice(1, -1)}</em> : p);
  const blocks = text.trim().split(/\n\s*\n/);
  return (
    <div className="md">
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        if (lines[0].startsWith("## ")) {
          const rest = lines.slice(1).join("\n");
          return <div key={i}><h2>{lines[0].slice(3)}</h2>{rest && <Md text={rest} />}</div>;
        }
        if (lines.every((l) => l.startsWith("- "))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>;
        if (lines.every((l) => /^\d+\. /.test(l))) return <ol key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\d+\. /, ""))}</li>)}</ol>;
        return <p key={i}>{inline(b)}</p>;
      })}
    </div>
  );
}
