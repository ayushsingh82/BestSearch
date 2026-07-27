import Sidebar from "./components/Sidebar";

// Login gate is disabled for now — Get Started goes straight to the dashboard.
// Pages/APIs that need a user (Actions, Sources, Web/LLM Analytics) already
// degrade gracefully to empty/anonymous state without auth.
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row w-full min-h-screen bg-background pt-[60px]">
      <Sidebar />
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
