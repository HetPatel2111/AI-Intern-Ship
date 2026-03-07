import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { type Application, type InsertApplication, type User, type Internship } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

type ApplicationWithDetails = Application & { 
  internship?: Internship; 
  student?: User;
  company?: User;
};

type UseApplicationsOptions = {
  refetchIntervalMs?: number | false;
  enabled?: boolean;
};

export function useApplications(options?: UseApplicationsOptions) {
  const refetchIntervalMs = options?.refetchIntervalMs ?? false;
  const enabled = options?.enabled ?? true;

  return useQuery({
    queryKey: [api.applications.list.path],
    queryFn: async () => {
      const res = await apiRequest("GET", api.applications.list.path);
      return res.json() as Promise<ApplicationWithDetails[]>;
    },
    enabled,
    refetchInterval: refetchIntervalMs,
    refetchIntervalInBackground: false,
    staleTime: 30_000,
  });
}

export function useCreateApplication() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: InsertApplication) => {
      const res = await apiRequest("POST", api.applications.create.path, data);
      return res.json() as Promise<Application>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.applications.list.path] });
      toast({ title: "Application submitted successfully!" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to apply", description: error.message, variant: "destructive" });
    }
  });
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async ({ id, status }: { id: number, status: 'pending' | 'accepted' | 'rejected' }) => {
      const res = await apiRequest("PATCH", `/api/applications/${id}/status`, { status });
      return res.json() as Promise<Application>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.applications.list.path] });
      toast({ title: "Status updated successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update status", description: error.message, variant: "destructive" });
    }
  });
}

export function useCancelApplication() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/applications/${id}`);
      return res.json() as Promise<{ message: string }>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.applications.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.internships.list.path] });
      queryClient.invalidateQueries({ queryKey: ["recommendations"] });
      toast({ title: "Application cancelled" });
    },
    onError: (error: Error) => {
      toast({ title: "Cancel failed", description: error.message, variant: "destructive" });
    },
  });
}
