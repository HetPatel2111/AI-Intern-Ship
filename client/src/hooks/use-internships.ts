import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type Internship, type InsertInternship } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

// Local schema with coercion for form
export const internshipFormSchema = z.object({
  title: z.string().min(5, "Title too short"),
  description: z.string().min(20, "Description needs more detail"),
  domain: z.string().min(2, "Domain required"),
  location: z.string().min(2, "Location required"),
  stipend: z.coerce.number().min(0, "Cannot be negative"),
  duration: z.coerce.number().min(1, "Minimum 1 month"),
  publishDurationDays: z.coerce.number().min(1, "Minimum 1 day").max(365, "Maximum 365 days"),
  maxInterns: z.coerce.number().min(1, "At least 1 intern required").max(100, "Maximum 100 interns"),
  experienceLevel: z.enum(['beginner', 'intermediate', 'advanced']),
  skills: z.string().transform((val) => val.split(',').map(s => s.trim()).filter(Boolean)),
});

export type InternshipFormInput = z.infer<typeof internshipFormSchema>;

export function useInternships() {
  return useQuery({
    queryKey: [api.internships.list.path],
    queryFn: async () => {
      const res = await apiRequest("GET", api.internships.list.path);
      return res.json() as Promise<Internship[]>;
    }
  });
}

export function useRecommendedInternships(studentId?: number) {
  return useQuery({
    queryKey: ['recommendations', studentId],
    queryFn: async () => {
      if (!studentId) return [];
      const url = buildUrl(api.internships.recommendations.path, { studentId });
      const res = await apiRequest("GET", url);
      return res.json() as Promise<(Internship & { matchScore: number, companyName?: string })[]>;
    },
    enabled: !!studentId,
  });
}

export function useCreateInternship() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: Omit<InsertInternship, 'companyId'> & { companyId: number }) => {
      const res = await apiRequest("POST", api.internships.create.path, data);
      return res.json() as Promise<Internship>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.internships.list.path] });
      toast({ title: "Internship posted successfully!" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to post internship", description: error.message, variant: "destructive" });
    }
  });
}
