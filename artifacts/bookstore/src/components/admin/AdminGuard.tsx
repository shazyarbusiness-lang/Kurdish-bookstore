import { useAdminMe, getAdminMeQueryKey } from "@workspace/api-client-react";
import { Redirect } from "wouter";
import { Loader2 } from "lucide-react";

interface AdminGuardProps {
  children: React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const { data, isLoading } = useAdminMe({
    query: { queryKey: getAdminMeQueryKey(), retry: false },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data?.authenticated) {
    return <Redirect to="/admin/login" />;
  }

  return <>{children}</>;
}
