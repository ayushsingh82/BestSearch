import Sidebar from "./components/Sidebar";

// Sign-in is enforced in middleware.ts
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dash flex flex-col md:flex-row w-full min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
