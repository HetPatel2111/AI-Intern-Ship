import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Briefcase, LogOut, LayoutDashboard, UserCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function Navbar() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [profileMode, setProfileMode] = useState<"view" | "edit">("view");
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    skills: "",
    domain: "",
    location: "",
    expectedStipend: "",
    duration: "",
    experienceLevel: "beginner",
    companyName: "",
    companyDescription: "",
  });

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || "",
      email: user.email || "",
      skills: (user.skills || []).join(", "),
      domain: user.domain || "",
      location: user.location || "",
      expectedStipend: user.expectedStipend?.toString() || "",
      duration: user.duration?.toString() || "",
      experienceLevel: user.experienceLevel || "beginner",
      companyName: user.companyName || "",
      companyDescription: user.companyDescription || "",
    });
  }, [user]);

  const saveProfile = async () => {
    if (!user) return;
    try {
      setIsSaving(true);
      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        ...(user.role === "student"
          ? {
              skills: form.skills
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
              domain: form.domain.trim() || null,
              location: form.location.trim() || null,
              expectedStipend: form.expectedStipend ? Number(form.expectedStipend) : null,
              duration: form.duration ? Number(form.duration) : null,
              experienceLevel: form.experienceLevel,
            }
          : {
              companyName: form.companyName.trim() || null,
              companyDescription: form.companyDescription.trim() || null,
            }),
      };

      const res = await apiRequest("PUT", `/api/users/${user.id}`, payload);
      const updatedUser = await res.json();
      queryClient.setQueryData(["/api/auth/me"], updatedUser);
      toast({ title: "Profile updated" });
      setProfileMode("view");
    } catch (error) {
      toast({
        title: "Profile update failed",
        description: error instanceof Error ? error.message : "Unable to save profile",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-primary/10 p-2 rounded-xl group-hover:bg-primary/20 transition-colors">
            <Briefcase className="w-5 h-5 text-primary" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">
            Intern<span className="text-primary">Match</span>
          </span>
        </Link>

        <nav className="flex items-center gap-4">
          {user ? (
            <>
              <Link href="/dashboard">
                <Button variant="ghost" className="hover-lift gap-2 font-medium text-muted-foreground hover:text-foreground">
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Button>
              </Link>
              
              <div className="h-6 w-px bg-border mx-2 hidden sm:block" />
              
              <div className="flex items-center gap-3">
                <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
                  <DialogTrigger asChild>
                    <button type="button" className="hidden sm:flex flex-col items-end text-right hover:opacity-80 transition-opacity">
                      <span className="text-sm font-semibold leading-none">{user.name}</span>
                      <span className="text-xs text-muted-foreground capitalize">{user.role}</span>
                    </button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[560px] max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{profileMode === "view" ? "Profile Details" : "Modify Profile"}</DialogTitle>
                    </DialogHeader>

                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant={profileMode === "view" ? "default" : "outline"}
                        onClick={() => setProfileMode("view")}
                      >
                        View Profile
                      </Button>
                      <Button
                        type="button"
                        variant={profileMode === "edit" ? "default" : "outline"}
                        onClick={() => setProfileMode("edit")}
                      >
                        Modify Profile
                      </Button>
                    </div>

                    {profileMode === "view" ? (
                      <div className="space-y-3 text-sm">
                        <div><span className="font-medium">Name:</span> {user.name}</div>
                        <div><span className="font-medium">Email:</span> {user.email}</div>
                        <div><span className="font-medium">Role:</span> <span className="capitalize">{user.role}</span></div>
                        {user.role === "student" ? (
                          <>
                            <div><span className="font-medium">Skills:</span> {(user.skills || []).join(", ") || "-"}</div>
                            <div><span className="font-medium">Domain:</span> {user.domain || "-"}</div>
                            <div><span className="font-medium">Location:</span> {user.location || "-"}</div>
                            <div><span className="font-medium">Expected Stipend:</span> {user.expectedStipend ?? "-"}</div>
                            <div><span className="font-medium">Duration:</span> {user.duration ?? "-"}</div>
                            <div><span className="font-medium">Experience Level:</span> {user.experienceLevel || "-"}</div>
                          </>
                        ) : (
                          <>
                            <div><span className="font-medium">Company Name:</span> {user.companyName || "-"}</div>
                            <div><span className="font-medium">Company Description:</span> {user.companyDescription || "-"}</div>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Name</Label>
                          <Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
                        </div>
                        <div className="space-y-2">
                          <Label>Email</Label>
                          <Input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
                        </div>
                        {user.role === "student" ? (
                          <>
                            <div className="space-y-2">
                              <Label>Skills (comma separated)</Label>
                              <Input value={form.skills} onChange={(e) => setForm((p) => ({ ...p, skills: e.target.value }))} />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-2">
                                <Label>Domain</Label>
                                <Input value={form.domain} onChange={(e) => setForm((p) => ({ ...p, domain: e.target.value }))} />
                              </div>
                              <div className="space-y-2">
                                <Label>Location</Label>
                                <Input value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} />
                              </div>
                              <div className="space-y-2">
                                <Label>Expected Stipend</Label>
                                <Input type="number" value={form.expectedStipend} onChange={(e) => setForm((p) => ({ ...p, expectedStipend: e.target.value }))} />
                              </div>
                              <div className="space-y-2">
                                <Label>Duration (months)</Label>
                                <Input type="number" value={form.duration} onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))} />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label>Experience Level</Label>
                              <Select value={form.experienceLevel} onValueChange={(value) => setForm((p) => ({ ...p, experienceLevel: value }))}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="beginner">Beginner</SelectItem>
                                  <SelectItem value="intermediate">Intermediate</SelectItem>
                                  <SelectItem value="advanced">Advanced</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="space-y-2">
                              <Label>Company Name</Label>
                              <Input value={form.companyName} onChange={(e) => setForm((p) => ({ ...p, companyName: e.target.value }))} />
                            </div>
                            <div className="space-y-2">
                              <Label>Company Description</Label>
                              <Textarea value={form.companyDescription} onChange={(e) => setForm((p) => ({ ...p, companyDescription: e.target.value }))} />
                            </div>
                          </>
                        )}
                        <div className="flex justify-end gap-2">
                          <Button type="button" variant="outline" onClick={() => setProfileMode("view")}>Cancel</Button>
                          <Button type="button" onClick={saveProfile} disabled={isSaving}>
                            {isSaving ? "Saving..." : "Save Changes"}
                          </Button>
                        </div>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={() => logout()}
                  title="Logout"
                  className="rounded-full border-border/50 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-all"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            </>
          ) : (
            <>
              <Link href="/auth">
                <Button variant="ghost" className="font-medium hover:bg-primary/5">
                  Sign In
                </Button>
              </Link>
              <Link href="/auth">
                <Button className="shadow-lg shadow-primary/20 hover:shadow-primary/30 hover:-translate-y-0.5 transition-all">
                  Get Started
                </Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/20 selection:text-primary">
      <Navbar />
      <main className="flex-1 w-full">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="h-full"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
