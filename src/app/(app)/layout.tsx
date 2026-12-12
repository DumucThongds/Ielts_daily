import { Sidebar } from "@/components/Sidebar";
import { requireUser } from "@/lib/data";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, admin, teacher } = await requireUser();
  return (
    <div className="app">
      <Sidebar name={user.name || user.email} admin={admin} teacher={teacher} />
      <main id="main">{children}</main>
    </div>
  );
}
