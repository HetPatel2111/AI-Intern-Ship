import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Banknote, Building, Zap, Users, TrendingUp } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Internship } from "@shared/schema";
import { motion } from "framer-motion";

interface InternshipCardProps {
  internship: Internship & { matchScore?: number, companyName?: string };
  onApply?: () => void;
  isApplying?: boolean;
  actionText?: string;
  hideAction?: boolean;
  skillGap?: {
    totalRequired: number;
    missingCount: number;
    missingSkills: string[];
  };
}

export function InternshipCard({ internship, onApply, isApplying, actionText = "Apply Now", hideAction = false, skillGap }: InternshipCardProps) {
  
  // Visual indicator for match score
  const getMatchColor = (score: number) => {
    if (score >= 80) return "text-emerald-600 bg-emerald-50 border-emerald-200";
    if (score >= 50) return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl p-6 border border-border/60 shadow-sm hover:shadow-lg hover:border-border transition-all duration-300 flex flex-col h-full group"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-display font-bold text-xl text-foreground group-hover:text-primary transition-colors">
            {internship.title}
          </h3>
          {(internship.companyName || internship.companyId) && (
            <div className="flex items-center text-muted-foreground mt-1 gap-1">
              <Building className="w-4 h-4" />
              <span className="font-medium">{internship.companyName || `Company #${internship.companyId}`}</span>
            </div>
          )}
        </div>
        
        {internship.matchScore !== undefined && (
          <div className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-xl border ${getMatchColor(internship.matchScore)}`}>
            <span className="text-xs font-bold uppercase tracking-wider mb-0.5 flex items-center gap-1">
              <Zap className="w-3 h-3" /> Match
            </span>
            <span className="text-lg font-black leading-none">{internship.matchScore}%</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <Badge variant="secondary" className="bg-secondary/50 text-secondary-foreground font-medium">
          {internship.domain}
        </Badge>
        <Badge variant="outline" className="border-border/50 text-muted-foreground">
          {internship.experienceLevel}
        </Badge>
      </div>

      <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-1">
        {internship.description}
      </p>

      <div className="space-y-4 mt-auto">
        <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground bg-muted/30 p-3 rounded-xl">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary/70" />
            <span className="truncate">{internship.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Banknote className="w-4 h-4 text-emerald-500" />
            <span>${internship.stipend}/mo</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-500" />
            <span>{internship.duration} Months</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-violet-500" />
            <span>{internship.maxInterns} Intern{internship.maxInterns > 1 ? "s" : ""}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-500" />
            <span>Live {internship.publishDurationDays} Days</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {internship.skills.slice(0, 4).map((skill, i) => (
            <Badge key={i} variant="outline" className="text-xs bg-background">
              {skill}
            </Badge>
          ))}
          {internship.skills.length > 4 && (
            <Badge variant="outline" className="text-xs bg-background text-muted-foreground">
              +{internship.skills.length - 4}
            </Badge>
          )}
        </div>

        {skillGap && (
          <div className="rounded-xl border border-border/60 bg-background p-3">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> Skill Gap
              </span>
              <span
                className={`text-xs font-semibold px-2 py-1 rounded-md ${
                  skillGap.missingCount === 0
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {skillGap.missingCount}/{skillGap.totalRequired || 0}
              </span>
            </div>
            {skillGap.totalRequired > 0 ? (
              skillGap.missingCount === 0 ? (
                <p className="text-xs text-emerald-700">Great fit. No missing required skills.</p>
              ) : (
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Missing: {skillGap.missingSkills.slice(0, 6).join(", ")}
                  {skillGap.missingSkills.length > 6 ? ` +${skillGap.missingSkills.length - 6} more` : ""}
                </p>
              )
            ) : (
              <p className="text-xs text-muted-foreground">Required skills not available for this internship.</p>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-muted-foreground">
            Posted {formatDistanceToNow(new Date(internship.createdAt || Date.now()), { addSuffix: true })}
          </span>
          {!hideAction && (
            <Button 
              onClick={onApply} 
              disabled={isApplying || !internship.isActive}
              className="rounded-xl shadow-md hover:-translate-y-0.5 transition-transform"
            >
              {isApplying ? "Processing..." : actionText}
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
