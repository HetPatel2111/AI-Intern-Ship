import { useState } from "react";
import { useInternships, useCreateInternship, internshipFormSchema, type InternshipFormInput } from "@/hooks/use-internships";
import { useApplications, useUpdateApplicationStatus } from "@/hooks/use-applications";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { InternshipCard } from "@/components/internship-card";
import { Loader2, Plus, Building, Users, Check, X } from "lucide-react";
import type { User } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export default function CompanyDashboard({ user }: { user: User }) {
  const [activeTab, setActiveTab] = useState<"postings" | "applications">("postings");
  const { data: allInternships, isLoading: isLoadingInt } = useInternships();
  const { data: allApplications, isLoading: isLoadingApps } = useApplications({
    refetchIntervalMs: activeTab === "applications" ? 15_000 : false,
  });
  const createMutation = useCreateInternship();
  const updateStatusMutation = useUpdateApplicationStatus();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Filter for this company
  const myInternships = allInternships?.filter(i => i.companyId === user.id) || [];
  // Get applications for this company's internships
  const myInternshipIds = new Set(myInternships.map(i => i.id));
  const receivedApplications = allApplications?.filter(a => myInternshipIds.has(a.internshipId)) || [];

  const form = useForm<InternshipFormInput>({
    resolver: zodResolver(internshipFormSchema),
    defaultValues: { experienceLevel: 'beginner' }
  });

  const onSubmit = (data: InternshipFormInput) => {
    createMutation.mutate({ ...data, companyId: user.id }, {
      onSuccess: () => {
        setIsDialogOpen(false);
        form.reset();
      }
    });
  };

  const handleStatusUpdate = (appId: number, status: 'accepted' | 'rejected') => {
    updateStatusMutation.mutate({ id: appId, status });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Company Dashboard</h1>
          <p className="text-muted-foreground mt-1">{user.companyName} Workspace</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all">
              <Plus className="w-5 h-5 mr-2" /> Post Internship
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl">Create New Internship</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input {...form.register("title")} placeholder="e.g. Frontend Developer Intern" />
                {form.formState.errors.title && <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea {...form.register("description")} className="h-24 resize-none" placeholder="Describe the role..." />
                {form.formState.errors.description && <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Domain</Label>
                  <Input {...form.register("domain")} placeholder="e.g. Engineering" />
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input {...form.register("location")} placeholder="e.g. Remote, NY" />
                </div>
                <div className="space-y-2">
                  <Label>Stipend ($/mo)</Label>
                  <Input type="number" {...form.register("stipend")} />
                </div>
                <div className="space-y-2">
                  <Label>Duration (months)</Label>
                  <Input type="number" {...form.register("duration")} />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Required Skills (comma separated)</Label>
                  <Input {...form.register("skills")} placeholder="React, TypeScript, Figma" />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Experience Level</Label>
                  <Select onValueChange={(val) => form.setValue("experienceLevel", val as any)} defaultValue="beginner">
                    <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <Button type="submit" disabled={createMutation.isPending} className="w-full sm:w-auto px-8">
                  {createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Post Internship
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "postings" | "applications")} className="w-full">
        <TabsList className="mb-6 bg-muted/50 p-1">
          <TabsTrigger value="postings" className="rounded-md gap-2">
            <Building className="w-4 h-4" /> My Postings
          </TabsTrigger>
          <TabsTrigger value="applications" className="rounded-md gap-2">
            <Users className="w-4 h-4" /> Received Applications
            {receivedApplications.filter(a => a.status === 'pending').length > 0 && (
              <span className="ml-1 bg-accent text-accent-foreground text-[10px] px-1.5 py-0.5 rounded-full">
                {receivedApplications.filter(a => a.status === 'pending').length} New
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="postings">
          {isLoadingInt ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2].map(i => <div key={i} className="h-[300px] rounded-2xl bg-muted/40 animate-pulse border border-border/50" />)}
            </div>
          ) : myInternships.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myInternships.map(internship => (
                <InternshipCard 
                  key={internship.id} 
                  internship={internship} 
                  hideAction={true}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-muted/20 rounded-3xl border border-dashed border-border">
              <Building className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold">No active postings</h3>
              <p className="text-muted-foreground">Create your first internship to start receiving applications.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="applications">
          {isLoadingApps ? (
            <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
          ) : receivedApplications.length > 0 ? (
            <div className="space-y-4">
              {receivedApplications.map(app => (
                <div key={app.id} className="bg-card border border-border/60 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row gap-6">
                  {/* Student Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg">
                        {app.student?.name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg leading-tight">{app.student?.name}</h3>
                        <p className="text-sm text-muted-foreground">{app.student?.email}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {app.student?.skills?.map((s: string, i: number) => (
                        <Badge key={i} variant="secondary" className="text-xs bg-secondary/50 font-normal">{s}</Badge>
                      ))}
                    </div>
                  </div>

                  {/* Application Info */}
                  <div className="flex-1 border-l border-border/50 pl-0 md:pl-6 pt-4 md:pt-0 border-t md:border-t-0">
                    <p className="text-sm text-muted-foreground mb-1">Applied for:</p>
                    <p className="font-medium">{app.internship?.title}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      <span className="font-semibold text-primary">Match: {app.matchScore}%</span>
                      <span className="text-muted-foreground">{formatDistanceToNow(new Date(app.appliedAt || Date.now()), { addSuffix: true })}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-2 border-t md:border-t-0 md:border-l border-border/50 pt-4 md:pt-0 pl-0 md:pl-6 min-w-[140px]">
                    {app.status === 'pending' ? (
                      <>
                        <Button 
                          size="icon" 
                          variant="outline" 
                          className="rounded-full border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
                          onClick={() => handleStatusUpdate(app.id, 'rejected')}
                          disabled={updateStatusMutation.isPending}
                          title="Reject"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          className="rounded-full bg-emerald-500 hover:bg-emerald-600 shadow-md shadow-emerald-500/20"
                          onClick={() => handleStatusUpdate(app.id, 'accepted')}
                          disabled={updateStatusMutation.isPending}
                          title="Accept"
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                      </>
                    ) : (
                      <Badge className={
                        app.status === 'accepted' 
                          ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-100" 
                          : "bg-red-100 text-red-800 hover:bg-red-100"
                      }>
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-muted/20 rounded-3xl border border-dashed border-border">
              <Users className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold">No applications yet</h3>
              <p className="text-muted-foreground">Applications for your postings will appear here.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
