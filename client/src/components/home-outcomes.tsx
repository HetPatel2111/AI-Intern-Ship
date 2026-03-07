import { motion } from "framer-motion";
import { useHomeAnalytics } from "@/hooks/use-home-analytics";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, BarChart, Bar, CartesianGrid, XAxis, YAxis } from "recharts";
import { Loader2, TrendingUp, Users, UserCheck, Building2 } from "lucide-react";

const statusColors = {
  approved: "#10b981",
  pending: "#f59e0b",
  rejected: "#ef4444",
};

export function HomeOutcomes() {
  const { data, isLoading } = useHomeAnalytics();

  if (isLoading) {
    return (
      <section className="max-w-6xl mx-auto mt-24">
        <div className="glass-card rounded-3xl p-10 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      </section>
    );
  }

  if (!data) return null;

  const chartConfig = {
    approved: { label: "Approved", color: statusColors.approved },
    pending: { label: "Pending", color: statusColors.pending },
    rejected: { label: "Rejected", color: statusColors.rejected },
    approvedBar: { label: "Approved", color: "#0ea5e9" },
  };

  const compactDomainData = data.approvalByDomain.map((item) => ({
    ...item,
    shortDomain: item.domain.length > 14 ? `${item.domain.slice(0, 14)}...` : item.domain,
  }));

  return (
    <section className="max-w-6xl mx-auto mt-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass-card rounded-3xl p-6 md:p-10 border border-border/50"
      >
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
          <div>
            <p className="text-primary text-sm font-medium mb-2">Live Platform Outcomes</p>
            <h2 className="text-3xl font-display font-bold">Application Success Snapshot</h2>
            <p className="text-muted-foreground mt-2">
              Real-time metrics from approvals and application activity across internships.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-2xl px-4 py-3 bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">
            <TrendingUp className="w-4 h-4" />
            <span className="font-semibold">{data.successRate}% overall success rate</span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-2xl p-4 bg-background/80 border border-border/60">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Users</span>
              <Users className="w-4 h-4 text-primary" />
            </div>
            <p className="text-2xl font-bold">{data.totalUsers}</p>
          </div>
          <div className="rounded-2xl p-4 bg-background/80 border border-border/60">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Students</span>
              <UserCheck className="w-4 h-4 text-accent" />
            </div>
            <p className="text-2xl font-bold">{data.totalStudents}</p>
          </div>
          <div className="rounded-2xl p-4 bg-background/80 border border-border/60">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Companies</span>
              <Building2 className="w-4 h-4 text-secondary-foreground" />
            </div>
            <p className="text-2xl font-bold">{data.totalCompanies}</p>
          </div>
          <div className="rounded-2xl p-4 bg-background/80 border border-border/60">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Applications</span>
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            <p className="text-2xl font-bold">{data.totalApplications}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl p-5 bg-background/80 border border-border/60">
            <h3 className="font-semibold mb-4">Application Status Mix</h3>
            <ChartContainer config={chartConfig} className="h-[260px] w-full">
              <PieChart>
                <Pie
                  data={data.statusDistribution}
                  dataKey="value"
                  nameKey="status"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {data.statusDistribution.map((entry) => (
                    <Cell key={entry.status} fill={statusColors[entry.status]} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ChartContainer>
          </div>

          <div className="rounded-2xl p-5 bg-background/80 border border-border/60">
            <h3 className="font-semibold mb-4">Approved by Domain</h3>
            <ChartContainer config={chartConfig} className="h-[260px] w-full">
              <BarChart data={compactDomainData} margin={{ top: 8, right: 8, left: 0, bottom: 36 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="shortDomain"
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  tick={{ fontSize: 11 }}
                />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                <Bar dataKey="approved" fill="var(--color-approvedBar)" radius={8} />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(_label, payload) => {
                        const first = payload?.[0] as { payload?: { domain?: string } } | undefined;
                        return first?.payload?.domain || "";
                      }}
                      formatter={(value, _name, item) => {
                        const payload = item.payload as { domain: string };
                        return (
                          <div className="flex items-center justify-between w-full gap-3">
                            <span className="text-muted-foreground">{payload.domain}</span>
                            <span className="font-mono font-medium">{String(value)}</span>
                          </div>
                        );
                      }}
                    />
                  }
                />
              </BarChart>
            </ChartContainer>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
