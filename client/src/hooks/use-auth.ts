import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type LoginInput, type User } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { z } from "zod";

// Create local schemas that coerce numbers for student registration
export const studentRegistrationSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.literal("student"),
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  skills: z.string().transform((val) => val.split(',').map(s => s.trim()).filter(Boolean)),
  domain: z.string().min(2, "Domain is required"),
  location: z.string().min(2, "Location is required"),
  expectedStipend: z.coerce.number().min(0, "Cannot be negative"),
  duration: z.coerce.number().min(1, "Must be at least 1 month"),
  experienceLevel: z.enum(['beginner', 'intermediate', 'advanced']),
});

export const companyRegistrationSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.literal("company"),
  name: z.string().min(2, "Contact name is required"),
  email: z.string().email("Invalid email address"),
  companyName: z.string().min(2, "Company name is required"),
  companyDescription: z.string().min(10, "Description is required"),
});

export type StudentRegInput = z.infer<typeof studentRegistrationSchema>;
export type CompanyRegInput = z.infer<typeof companyRegistrationSchema>;
type ResumeExtractResponse = { skills: string[] };

export function useAuth() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: user, isLoading, error } = useQuery<User | null>({
    queryKey: ["/api/auth/me"],
    queryFn: async () => {
      try {
        const res = await fetch("/api/auth/me", {
          credentials: "include",
        });
        if (res.status === 401) return null;
        if (!res.ok) return null;
        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) return null;
        return res.json();
      } catch (err) {
        return null;
      }
    },
    staleTime: Infinity,
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginInput) => {
      const res = await apiRequest("POST", "/api/auth/login", data);
      return res.json();
    },
    onSuccess: (user: User) => {
      queryClient.setQueryData(["/api/auth/me"], user);
      toast({ title: "Welcome back!", description: `Logged in as ${user.name}` });
      setLocation("/dashboard");
    },
    onError: (error: Error) => {
      toast({ title: "Login failed", description: error.message, variant: "destructive" });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: any) => {
      // Backend expects InsertUser format
      const payload = { ...data };
      const res = await apiRequest("POST", "/api/auth/register", payload);
      return res.json();
    },
    onSuccess: (user: User) => {
      queryClient.setQueryData(["/api/auth/me"], user);
      toast({ title: "Account created!", description: "Welcome to the platform." });
      setLocation("/dashboard");
    },
    onError: (error: Error) => {
      toast({ title: "Registration failed", description: error.message, variant: "destructive" });
    },
  });

  const extractResumeSkillsMutation = useMutation({
    mutationFn: async (file: File) => {
      const extension = file.name.split(".").pop()?.toLowerCase() || "";
      if (!["pdf", "txt", "md"].includes(extension)) {
        throw new Error("Upload a PDF or TXT resume.");
      }

      const formData = new FormData();
      formData.append("resume", file);
      const res = await fetch("/api/resume/extract-file", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!res.ok) {
        const message = (await res.text()) || "Resume parsing failed";
        throw new Error(message);
      }
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("Unexpected server response. Restart server and try again.");
      }
      const payload: ResumeExtractResponse = await res.json();
      if (!payload.skills.length) {
        throw new Error("No clear technical skills found in this resume.");
      }
      return payload.skills;
    },
    onError: (error: Error) => {
      toast({ title: "Resume parsing failed", description: error.message, variant: "destructive" });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/auth/logout");
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/auth/me"], null);
      queryClient.clear();
      setLocation("/");
      toast({ title: "Logged out successfully" });
    },
  });

  return {
    user,
    isLoading,
    login: loginMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    register: registerMutation.mutate,
    extractResumeSkills: extractResumeSkillsMutation.mutateAsync,
    isRegistering: registerMutation.isPending,
    isExtractingResumeSkills: extractResumeSkillsMutation.isPending,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
  };
}


