import { useState } from "react";
import { useRecommendedInternships } from "@/hooks/use-internships";
import { useApplications, useCreateApplication } from "@/hooks/use-applications";
import { InternshipCard } from "@/components/internship-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader2, Inbox, Briefcase, FileCheck, XCircle, Clock } from "lucide-react";
import type { User } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export default function StudentDashboard({ user }: { user: User }) {
  const { data: recommendations, isLoading: isLoadingRecs } = useRecommendedInternships(user.id);
  const { data: applications, isLoading: isLoadingApps } = useApplications();
  const applyMutation = useCreateApplication();
  const [applyingTo, setApplyingTo] = useState<number | null>(null);

  // Filter applications for current student
  const myApplications = applications?.filter(app => app.studentId === user.id) || [];
  const appliedInternshipIds = new Set(myApplications.map(a => a.internshipId));

  const handleApply = (internshipId: number, matchScore: number) => {
    setApplyingTo(internshipId);
    applyMutation.mutate(
      { internshipId, studentId: user.id, matchScore },
      { onSettled: () => setApplyingTo(null) }
    );
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'accepted': return <FileCheck className="w-4 h-4 text-emerald-500" />;
      case 'rejected': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-amber-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'accepted': return <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border-none">Accepted</Badge>;
      case 'rejected': return <Badge className="bg-red-100 text-red-800 hover:bg-red-200 border-none">Rejected</Badge>;
      default: return <Badge variant="secondary" className="bg-amber-100 text-amber-800 hover:bg-amber-200 border-none">Pending</Badge>;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Student Dashboard</h1>
        <p className="text-muted-foreground mt-1">Discover opportunities tailored to your profile.</p>
      </div>

      <Tabs defaultValue="recommendations" className="w-full">
        <TabsList className="mb-6 bg-muted/50 p-1">
          <TabsTrigger value="recommendations" className="rounded-md gap-2">
            <Briefcase className="w-4 h-4" /> Recommended for You
          </TabsTrigger>
          <TabsTrigger value="applications" className="rounded-md gap-2">
            <Inbox className="w-4 h-4" /> My Applications
            {myApplications.length > 0 && (
              <span className="ml-1 bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 rounded-full">
                {myApplications.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="recommendations" className="mt-0">
          {isLoadingRecs ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-[300px] rounded-2xl bg-muted/40 animate-pulse border border-border/50" />
              ))}
            </div>
          ) : recommendations && recommendations.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.map(internship => {
                const hasApplied = appliedInternshipIds.has(internship.id);
                return (
                  <InternshipCard 
                    key={internship.id} 
                    internship={internship} 
                    actionText={hasApplied ? "Applied" : "Apply Now"}
                    isApplying={applyingTo === internship.id}
                    hideAction={hasApplied}
                    onApply={() => handleApply(internship.id, internship.matchScore)}
                  />
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20 bg-muted/20 rounded-3xl border border-dashed border-border">
              <Briefcase className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold">No recommendations yet</h3>
              <p className="text-muted-foreground">Complete your profile to get better matches.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="applications">
          {isLoadingApps ? (
            <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
          ) : myApplications.length > 0 ? (
            <div className="space-y-4">
              {myApplications.map(app => (
                <div key={app.id} className="bg-card border border-border/60 rounded-xl p-5 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center hover:border-border transition-colors">
                  <div>
                    <h3 className="font-semibold text-lg">{app.internship?.title || 'Unknown Internship'}</h3>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5" /> {app.internship?.domain}
                      </span>
                      <span>•</span>
                      <span>Applied {formatDistanceToNow(new Date(app.appliedAt || Date.now()), { addSuffix: true })}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {getStatusBadge(app.status)}
                    <span className="text-xs font-medium text-muted-foreground bg-muted/50 px-2 py-1 rounded-md">
                      Match Score: {app.matchScore}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
             <div className="text-center py-20 bg-muted/20 rounded-3xl border border-dashed border-border">
              <Inbox className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold">No applications yet</h3>
              <p className="text-muted-foreground">Apply to recommended internships to see them here.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
