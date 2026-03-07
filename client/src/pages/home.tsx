import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, Sparkles, Building2, GraduationCap } from "lucide-react";
import { motion } from "framer-motion";
import { HomeOutcomes } from "@/components/home-outcomes";
import pmPhoto from "../../assets/PM_photo-removebg-preview.png";

export default function Home() {
  return (
    <Layout>
      <div className="relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-gradient-to-b from-primary/5 to-transparent -z-10" />
        <div className="absolute -top-48 -right-48 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10" />
        <div className="absolute top-48 -left-48 w-96 h-96 bg-accent/10 rounded-full blur-3xl -z-10" />

        <div className="container mx-auto px-4 pt-24 pb-32">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                AI-Powered Matching
              </span>
              <h1 className="text-5xl md:text-7xl font-display font-bold text-foreground leading-[1.1]">
                Find the perfect <span className="text-gradient">internship</span> without the noise.
              </h1>
            </motion.div>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
            >
              Our content-based filtering algorithm matches students with opportunities based on skills, domain, location, and expectations in seconds.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8"
            >
              <Link href="/auth">
                <Button size="lg" className="w-full sm:w-auto text-lg h-14 px-8 shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-1 transition-all rounded-full">
                  I'm a Student
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/auth">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg h-14 px-8 border-border/50 bg-white/50 backdrop-blur-sm hover:bg-white hover:border-border hover:-translate-y-1 transition-all rounded-full">
                  I'm a Company
                  <Building2 className="ml-2 w-5 h-5 text-muted-foreground" />
                </Button>
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="mt-16 max-w-5xl mx-auto rounded-3xl border border-border/50 bg-gradient-to-r from-primary/5 via-background to-accent/10 p-6 md:p-10"
          >
            <div className="grid md:grid-cols-[1.4fr_1fr] gap-6 items-center">
              <div>
                <p className="text-xs font-semibold tracking-wider text-primary uppercase mb-2">PM Internship Initiative</p>
                <h2 className="text-2xl md:text-3xl font-display font-bold leading-tight">
                  Empowering Youth Through Practical Industry Experience
                </h2>
                <p className="text-muted-foreground mt-3 leading-relaxed">
                  This platform supports internship opportunities that help students build real-world skills,
                  gain confidence, and contribute to the nation&apos;s growth through innovation and work readiness.
                </p>
              </div>
              <div className="flex justify-center md:justify-end">
                <img
                  src={pmPhoto}
                  alt="Honourable Prime Minister"
                  className="w-[220px] md:w-[280px] object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.18)]"
                />
              </div>
            </div>
          </motion.div>

          {/* Feature highlights */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid md:grid-cols-3 gap-8 mt-32 max-w-5xl mx-auto"
          >
            {[
              {
                icon: <CheckCircle2 className="w-8 h-8 text-accent" />,
                title: "Weighted Scoring",
                desc: "Matches based on 5 key factors: Skill, Domain, Location, Stipend, and Experience Level."
              },
              {
                icon: <GraduationCap className="w-8 h-8 text-primary" />,
                title: "For All Students",
                desc: "Designed to help students from all cities access quality opportunities easily."
              },
              {
                icon: <Building2 className="w-8 h-8 text-secondary-foreground" />,
                title: "Pre-qualified Leads",
                desc: "Companies receive pre-matched candidates, saving hours of manual resume screening."
              }
            ].map((feature, i) => (
              <div key={i} className="glass-card p-8 rounded-3xl hover-lift">
                <div className="bg-background rounded-2xl w-14 h-14 flex items-center justify-center mb-6 shadow-sm border border-border/50">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </motion.div>

          <HomeOutcomes />
        </div>
      </div>
    </Layout>
  );
}
