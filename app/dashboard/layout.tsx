// Auth optional for testing scan flow — re-enable redirect when login is required
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
