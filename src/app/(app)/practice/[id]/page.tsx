import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { draft } from "@/db/schema";
import { getContent, requireUser } from "@/lib/data";
import { aiEnabled } from "@/lib/ai";
import { publicQuestions, QTYPE_LABEL, SKILL_NAME, SKILL_SLUG, type ListeningBody, type MockBody, type ReadingBody, type SpeakingBody, type WritingBody } from "@/lib/ielts";
import { Head, LicenseNote } from "@/components/ui";
import { ObjectiveTest } from "@/components/ObjectiveTest";
import { WritingTask } from "@/components/WritingTask";
import { SpeakingTask } from "@/components/SpeakingTask";

export default async function Practice({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ mock?: string }> }) {
  const { id } = await params;
  const { mock } = await searchParams;
  const { user } = await requireUser();
  const c = await getContent(id);
  if (!c || c.kind !== "practice" || c.licenseStatus !== "allowed") notFound();
  let nextHref: string | undefined;
  if (mock) {
    const m = await getContent(mock);
    const secs = m ? (m.body as MockBody).sections : [];
    const i = secs.indexOf(id);
    nextHref = i >= 0 && i < secs.length - 1 ? `/practice/${secs[i + 1]}?mock=${mock}` : `/mock/${mock}`;
  }
  const sub = <>{SKILL_NAME[c.skill]} · {QTYPE_LABEL[c.questionType] ?? c.questionType} · {c.topic} · độ khó {c.difficulty}/5 · {c.estMinutes} phút{mock && <> · <b>chế độ thi thử</b></>}</>;
  const back = <div className="row"><LicenseNote c={c} /><Link href={mock ? `/mock/${mock}` : `/skills/${SKILL_SLUG[c.skill]}`}>← Quay lại</Link></div>;

  if (c.skill === "R" || c.skill === "L") {
    const b = c.body as ReadingBody & ListeningBody;
    return (
      <>
        <Head title={c.title} sub={sub} right={back} />
        <ObjectiveTest id={c.id} skill={c.skill} instructions={b.instructions} passage={c.skill === "R" ? b.passage : undefined} audioUrl={b.audioUrl}
          questions={publicQuestions(b.questions)} minutes={c.estMinutes} mockId={mock} nextHref={nextHref} />
      </>
    );
  }
  if (c.skill === "W") {
    const b = c.body as WritingBody;
    const [d] = await db.select().from(draft).where(and(eq(draft.userId, user.id), eq(draft.contentId, c.id)));
    return (
      <>
        <Head title={c.title} sub={sub} right={back} />
        <WritingTask id={c.id} task={b.task} prompt={b.prompt} data={b.data} minWords={b.minWords} minutes={b.minutes} initial={d?.text ?? ""} mockId={mock} aiOn={aiEnabled()} nextHref={nextHref} />
      </>
    );
  }
  const b = c.body as SpeakingBody;
  return (
    <>
      <Head title={c.title} sub={sub} right={back} />
      <SpeakingTask id={c.id} part={b.part} questions={b.questions} cue={b.cue} prepSec={b.prepSec} speakSec={b.speakSec} mockId={mock}
        aiOn={aiEnabled()} blobOn={!!process.env.BLOB_READ_WRITE_TOKEN} nextHref={nextHref} />
    </>
  );
}
