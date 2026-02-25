import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import StudentDashboard from "./student-dashboard";
import CompanyDashboard from "./company-dashboard";
import { Layout } from "@/components/layout";
import { Loader2 } from "lucide-react";

export default function DashboardController() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/auth");
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) {
    return (
      <Layout>
        <div className="flex-1 flex items-center justify-center min-h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!user) return null;

  return (
    <Layout>
      {user.role === 'student' ? <StudentDashboard user={user} /> : <CompanyDashboard user={user} />}
    </Layout>
  );
}
