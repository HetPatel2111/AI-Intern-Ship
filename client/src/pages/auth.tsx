import { useState } from "react";
import { Layout } from "@/components/layout";
import { useAuth, studentRegistrationSchema, companyRegistrationSchema, type StudentRegInput, type CompanyRegInput } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Briefcase, GraduationCap, Upload } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});
type LoginInput = z.infer<typeof loginSchema>;

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [regRole, setRegRole] = useState<"student" | "company">("student");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  
  const { login, isLoggingIn, register, isRegistering, extractResumeSkills, isExtractingResumeSkills } = useAuth();

  const loginForm = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });
  const studentForm = useForm<StudentRegInput>({ 
    resolver: zodResolver(studentRegistrationSchema),
    defaultValues: { role: 'student', experienceLevel: 'beginner' }
  });
  const companyForm = useForm<CompanyRegInput>({ 
    resolver: zodResolver(companyRegistrationSchema),
    defaultValues: { role: 'company' }
  });

  const onLogin = (data: LoginInput) => login(data);
  const onStudentReg = (data: StudentRegInput) => register(data);
  const onCompanyReg = (data: CompanyRegInput) => register(data);
  const onExtractSkills = async () => {
    if (!resumeFile) return;
    try {
      const skills = await extractResumeSkills(resumeFile);
      if (skills.length > 0) {
        studentForm.setValue("skills", skills.join(", ") as any, { shouldValidate: true });
      }
    } catch {
      // Error toast is handled in the hook mutation.
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 flex justify-center min-h-[calc(100vh-4rem)]">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-2xl glass-card rounded-3xl p-6 sm:p-10 shadow-2xl shadow-black/5"
        >
          <div className="text-center mb-8">
            <h1 className="text-3xl font-display font-bold text-foreground">
              {activeTab === "login" ? "Welcome Back" : "Create an Account"}
            </h1>
            <p className="text-muted-foreground mt-2">
              {activeTab === "login" ? "Enter your credentials to access your dashboard" : "Join the platform to find or post opportunities"}
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8 bg-muted/50 p-1 rounded-xl">
              <TabsTrigger value="login" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Log In</TabsTrigger>
              <TabsTrigger value="register" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Register</TabsTrigger>
            </TabsList>

            <AnimatePresence mode="wait">
              {activeTab === "login" && (
                <motion.div
                  key="login"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                >
                  <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4 max-w-md mx-auto">
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input type="email" {...loginForm.register("email")} className="bg-background" />
                      {loginForm.formState.errors.email && <p className="text-sm text-destructive">{loginForm.formState.errors.email.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label>Password</Label>
                      <Input type="password" {...loginForm.register("password")} className="bg-background" />
                      {loginForm.formState.errors.password && <p className="text-sm text-destructive">{loginForm.formState.errors.password.message}</p>}
                    </div>
                    <Button type="submit" className="w-full h-12 text-md mt-6" disabled={isLoggingIn}>
                      {isLoggingIn ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In"}
                    </Button>
                  </form>
                </motion.div>
              )}

              {activeTab === "register" && (
                <motion.div
                  key="register"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex gap-4 mb-8 max-w-md mx-auto">
                    <Button 
                      type="button" 
                      variant={regRole === "student" ? "default" : "outline"}
                      className={`flex-1 h-14 rounded-xl ${regRole !== 'student' && 'bg-background hover:bg-muted'}`}
                      onClick={() => setRegRole("student")}
                    >
                      <GraduationCap className="mr-2 w-5 h-5" />
                      Student
                    </Button>
                    <Button 
                      type="button" 
                      variant={regRole === "company" ? "default" : "outline"}
                      className={`flex-1 h-14 rounded-xl ${regRole !== 'company' && 'bg-background hover:bg-muted'}`}
                      onClick={() => setRegRole("company")}
                    >
                      <Briefcase className="mr-2 w-5 h-5" />
                      Company
                    </Button>
                  </div>

                  {regRole === "student" ? (
                    <form onSubmit={studentForm.handleSubmit(onStudentReg)} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Username</Label>
                          <Input {...studentForm.register("username")} className="bg-background" />
                          {studentForm.formState.errors.username && <p className="text-sm text-destructive">{studentForm.formState.errors.username.message}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label>Password</Label>
                          <Input type="password" {...studentForm.register("password")} className="bg-background" />
                          {studentForm.formState.errors.password && <p className="text-sm text-destructive">{studentForm.formState.errors.password.message}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label>Full Name</Label>
                          <Input {...studentForm.register("name")} className="bg-background" />
                        </div>
                        <div className="space-y-2">
                          <Label>Email</Label>
                          <Input type="email" {...studentForm.register("email")} className="bg-background" />
                        </div>
                        <div className="space-y-2">
                          <Label>Preferred Domain (e.g., Frontend, Data Science)</Label>
                          <Input {...studentForm.register("domain")} className="bg-background" />
                        </div>
                        <div className="space-y-2">
                          <Label>Preferred Location</Label>
                          <Input {...studentForm.register("location")} className="bg-background" />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label>Skills (comma separated)</Label>
                          <Input {...studentForm.register("skills")} placeholder="React, Python, SQL" className="bg-background" />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label>Upload Resume (optional)</Label>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <Input
                              type="file"
                              accept=".pdf,.txt,.md"
                              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                              className="bg-background"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={onExtractSkills}
                              disabled={!resumeFile || isExtractingResumeSkills}
                              className="sm:w-auto w-full"
                            >
                              {isExtractingResumeSkills ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                              <span className="ml-2">Extract Skills</span>
                            </Button>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Upload PDF or TXT resume for skill extraction.
                          </p>
                        </div>
                        <div className="space-y-2">
                          <Label>Expected Stipend (Monthly)</Label>
                          <Input type="number" {...studentForm.register("expectedStipend")} className="bg-background" />
                        </div>
                        <div className="space-y-2">
                          <Label>Duration (Months)</Label>
                          <Input type="number" {...studentForm.register("duration")} className="bg-background" />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label>Experience Level</Label>
                          <Select onValueChange={(val) => studentForm.setValue("experienceLevel", val as any)} defaultValue="beginner">
                            <SelectTrigger className="bg-background"><SelectValue placeholder="Select level" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="beginner">Beginner</SelectItem>
                              <SelectItem value="intermediate">Intermediate</SelectItem>
                              <SelectItem value="advanced">Advanced</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <Button type="submit" className="w-full h-14 text-lg" disabled={isRegistering}>
                        {isRegistering ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Student Account"}
                      </Button>
                    </form>
                  ) : (
                    <form onSubmit={companyForm.handleSubmit(onCompanyReg)} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Username</Label>
                          <Input {...companyForm.register("username")} className="bg-background" />
                        </div>
                        <div className="space-y-2">
                          <Label>Password</Label>
                          <Input type="password" {...companyForm.register("password")} className="bg-background" />
                        </div>
                        <div className="space-y-2">
                          <Label>Contact Name</Label>
                          <Input {...companyForm.register("name")} className="bg-background" />
                        </div>
                        <div className="space-y-2">
                          <Label>Contact Email</Label>
                          <Input type="email" {...companyForm.register("email")} className="bg-background" />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label>Company Name</Label>
                          <Input {...companyForm.register("companyName")} className="bg-background" />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label>Company Description</Label>
                          <Textarea {...companyForm.register("companyDescription")} className="bg-background resize-none h-24" />
                        </div>
                      </div>
                      <Button type="submit" className="w-full h-14 text-lg" disabled={isRegistering}>
                        {isRegistering ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Company Account"}
                      </Button>
                    </form>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </Tabs>
        </motion.div>
      </div>
    </Layout>
  );
}
