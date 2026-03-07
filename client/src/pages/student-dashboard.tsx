import { useState } from "react";
import { useRecommendedInternships } from "@/hooks/use-internships";
import { useApplications, useCreateApplication, useCancelApplication } from "@/hooks/use-applications";
import { InternshipCard } from "@/components/internship-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, Inbox, Briefcase, FileCheck, XCircle, Clock, PauseCircle } from "lucide-react";
import type { User } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export default function StudentDashboard({ user }: { user: User }) {
  const { data: recommendations, isLoading: isLoadingRecs } = useRecommendedInternships(user.id);
  const { data: applications, isLoading: isLoadingApps } = useApplications({ refetchIntervalMs: false });
  const applyMutation = useCreateApplication();
  const cancelMutation = useCancelApplication();
  const [applyingTo, setApplyingTo] = useState<number | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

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

  const handleCancel = (applicationId: number) => {
    setCancellingId(applicationId);
    cancelMutation.mutate(applicationId, {
      onSettled: () => setCancellingId(null),
    });
  };

  const inferSkillsFromText = (text: string) => {
    const normalized = text.toLowerCase();
    const skillHints = [
      "react", "typescript", "javascript", "node.js", "node", "express", "python",
      "sql", "postgresql", "mongodb", "figma", "html", "css", "tailwind", "power bi",
      "pandas", "machine learning", "aws", "docker", "git"
    ];
    return skillHints
      .filter((hint) => normalized.includes(hint))
      .map((hint) => (hint === "node" ? "Node.js" : hint.replace(/\b\w/g, (c) => c.toUpperCase())));
  };

  const getSkillGap = (app: { internship?: { skills?: string[]; title?: string; description?: string; domain?: string } }) => {
    const requiredSkills =
      app.internship?.skills && app.internship.skills.length > 0
        ? app.internship.skills
        : inferSkillsFromText(
            `${app.internship?.title || ""} ${app.internship?.description || ""} ${app.internship?.domain || ""}`,
          );

    const studentSkills = new Set((user.skills || []).map((skill) => skill.toLowerCase().trim()));
    const missingSkills = requiredSkills.filter(
      (skill) => !studentSkills.has(skill.toLowerCase().trim()),
    );
    return {
      totalRequired: requiredSkills.length,
      missingCount: missingSkills.length,
      missingSkills,
    };
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'accepted': return <FileCheck className="w-4 h-4 text-emerald-500" />;
      case 'rejected': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'suspended': return <PauseCircle className="w-4 h-4 text-slate-500" />;
      default: return <Clock className="w-4 h-4 text-amber-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'accepted': return <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border-none">Accepted</Badge>;
      case 'rejected': return <Badge className="bg-red-100 text-red-800 hover:bg-red-200 border-none">Rejected</Badge>;
      case 'suspended': return <Badge className="bg-slate-100 text-slate-800 hover:bg-slate-200 border-none">Suspended</Badge>;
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
                const gap = getSkillGap({ internship });
                return (
                  <InternshipCard
                    key={internship.id}
                    internship={internship}
                    actionText={hasApplied ? "Applied" : "Apply Now"}
                    isApplying={applyingTo === internship.id}
                    hideAction={hasApplied}
                    onApply={() => handleApply(internship.id, internship.matchScore)}
                    skillGap={gap}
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
                    <div className="flex items-center gap-2">
                      {getStatusIcon(app.status)}
                      {getStatusBadge(app.status)}
                    </div>
                    <span className="text-xs font-medium text-muted-foreground bg-muted/50 px-2 py-1 rounded-md">
                      Match Score: {app.matchScore}%
                    </span>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="secondary">View Details</Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[560px]">
                        <DialogHeader>
                          <DialogTitle>Application Details</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 text-sm">
                          <div className="p-3 rounded-lg border border-border/60 bg-muted/20">
                            <p className="font-semibold text-base">{app.internship?.title || "Internship"}</p>
                            <p className="text-muted-foreground mt-1">{app.internship?.description || "-"}</p>
                          </div>
                          <div>
                            <p><span className="font-medium">Company:</span> {app.company?.companyName || app.company?.name || "N/A"}</p>
                            <p><span className="font-medium">Company Email:</span> {app.company?.email || "N/A"}</p>
                            <p><span className="font-medium">Company Description:</span> {app.company?.companyDescription || "N/A"}</p>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <p><span className="font-medium">Domain:</span> {app.internship?.domain || "N/A"}</p>
                            <p><span className="font-medium">Location:</span> {app.internship?.location || "N/A"}</p>
                            <p><span className="font-medium">Stipend:</span> {app.internship?.stipend ?? "N/A"}</p>
                            <p><span className="font-medium">Duration:</span> {app.internship?.duration ?? "N/A"} months</p>
                            <p><span className="font-medium">Status:</span> <span className="capitalize">{app.status}</span></p>
                            <p><span className="font-medium">Match Score:</span> {app.matchScore}%</p>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                    {(app.status === "pending" || app.status === "suspended") && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleCancel(app.id)}
                        disabled={cancellingId === app.id}
                        className="mt-1"
                      >
                        {cancellingId === app.id ? "Cancelling..." : "Cancel Application"}
                      </Button>
                    )}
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
