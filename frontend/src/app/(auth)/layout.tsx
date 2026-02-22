export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Simple pass-through layout - AuthLayout component handles the full design
  return <>{children}</>
}
