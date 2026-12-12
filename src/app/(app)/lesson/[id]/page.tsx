import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent, requireUser } from "@/lib/data";
import type { LessonBody } from "@/lib/ielts";
import { SKILL_SLUG, SKILL_NAME } from "@/lib/ielts";
import { Head, LicenseNote, Md } from "@/components/ui";

export default async function Lesson({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const c = await getContent((await params).id);
  if (!c || c.kind !== "lesson" || c.licenseStatus !== "allowed") notFound();
  return (
    <>
      <Head title={c.title} sub={<>{SKILL_NAME[c.skill]} · {c.estMinutes} phút</>} right={<LicenseNote c={c} />} />
      <article className="card" style={{ maxWidth: 760 }}><Md text={(c.body as LessonBody).markdown} /></article>
      <p><Link href={`/skills/${SKILL_SLUG[c.skill]}`}>← Về khu vực {SKILL_NAME[c.skill]}</Link></p>
    </>
  );
}
