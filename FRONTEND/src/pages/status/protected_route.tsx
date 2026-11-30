import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useAuthContext } from "@/features/auth/components/auth_provider";

export default function ProtectedRoute() {
  const { signedIn: user, isLoading } = useAuthContext();
  const location = useLocation();

  if (isLoading) {
    return <div className="p-8 text-center text-sm text-(--text-muted)">Carregando sessão...</div>;
  }

  if (!user) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
