import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { ReactNode } from "react";

export default function ProtectedRoute({
  children,
  requireAdmin = false,
}: {
  children: ReactNode;
  requireAdmin?: boolean;
}) {
  const { session, role, loading } = useAuth();
  const loc = useLocation();

  if (loading) {
    return (
      <div className="container py-32 text-center text-muted-foreground">Loading...</div>
    );
  }

  if (!session) return <Navigate to="/auth" state={{ from: loc.pathname }} replace />;
  if (requireAdmin && role !== "admin") return <Navigate to="/" replace />;

  return <>{children}</>;
}
