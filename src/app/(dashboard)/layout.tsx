import { Sidebar } from "@/components/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 min-h-screen bg-paper">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="max-w-[44rem] mx-auto px-12 py-20">{children}</div>
      </main>
    </div>
  );
}
