import "dotenv/config";
import { db } from "../server/db";
import { applications, internships, users } from "../shared/schema";

type CompanySeed = {
  username: string;
  password: string;
  name: string;
  email: string;
  companyName: string;
  companyDescription: string;
  internships: Array<{
    title: string;
    description: string;
    domain: string;
    location: string;
    stipend: number;
    duration: number;
    publishDurationDays: number;
    maxInterns: number;
    experienceLevel: "beginner" | "intermediate" | "advanced";
    skills: string[];
  }>;
};

const companies: CompanySeed[] = [
  {
    username: "innovatelabs",
    password: "123456789",
    name: "Aarav Mehta",
    email: "hr@innovatelabs.ai",
    companyName: "Innovate Labs",
    companyDescription:
      "AI product studio focused on automation tools for startups.",
    internships: [
      {
        title: "AI Engineer Intern",
        description:
          "Build ML pipelines and support LLM-based feature experiments.",
        domain: "Artificial Intelligence",
        location: "Remote",
        stipend: 18000,
        duration: 6,
        publishDurationDays: 45,
        maxInterns: 4,
        experienceLevel: "intermediate",
        skills: ["Python", "Machine Learning", "PyTorch", "SQL"],
      },
      {
        title: "Frontend Intern",
        description: "Develop dashboard interfaces using React and Tailwind.",
        domain: "Software Engineering",
        location: "Bengaluru",
        stipend: 12000,
        duration: 4,
        publishDurationDays: 30,
        maxInterns: 3,
        experienceLevel: "beginner",
        skills: ["React", "TypeScript", "Tailwind CSS"],
      },
    ],
  },
  {
    username: "cloudbridge",
    password: "123456789",
    name: "Riya Sharma",
    email: "careers@cloudbridge.io",
    companyName: "CloudBridge Systems",
    companyDescription:
      "Cloud-first engineering company building scalable SaaS backends.",
    internships: [
      {
        title: "Backend Developer Intern",
        description:
          "Work on Node.js services, APIs, and PostgreSQL data models.",
        domain: "Software Engineering",
        location: "Pune",
        stipend: 15000,
        duration: 6,
        publishDurationDays: 40,
        maxInterns: 2,
        experienceLevel: "intermediate",
        skills: ["Node.js", "Express", "PostgreSQL", "TypeScript"],
      },
    ],
  },
  {
    username: "finpulse",
    password: "123456789",
    name: "Kunal Verma",
    email: "talent@finpulse.in",
    companyName: "FinPulse Analytics",
    companyDescription:
      "Fintech analytics platform helping businesses with risk and insights.",
    internships: [
      {
        title: "Data Analyst Intern",
        description:
          "Create dashboards, clean datasets, and assist analytics pipelines.",
        domain: "Data Science",
        location: "Mumbai",
        stipend: 14000,
        duration: 5,
        publishDurationDays: 35,
        maxInterns: 3,
        experienceLevel: "beginner",
        skills: ["SQL", "Python", "Pandas", "Power BI"],
      },
    ],
  },
  {
    username: "designhive",
    password: "123456789",
    name: "Nidhi Kapoor",
    email: "jobs@designhive.studio",
    companyName: "DesignHive Studio",
    companyDescription:
      "Product design and frontend agency crafting UX for digital brands.",
    internships: [
      {
        title: "UI/UX Intern",
        description:
          "Design user flows, wireframes, and high-fidelity interfaces.",
        domain: "Product Design",
        location: "Delhi",
        stipend: 10000,
        duration: 3,
        publishDurationDays: 25,
        maxInterns: 2,
        experienceLevel: "beginner",
        skills: ["Figma", "Design Systems", "HTML", "CSS"],
      },
    ],
  },
  {
    username: "cybernest",
    password: "123456789",
    name: "Sana Iqbal",
    email: "hr@cybernest.security",
    companyName: "CyberNest Security",
    companyDescription:
      "Cybersecurity company specializing in secure app development and audits.",
    internships: [
      {
        title: "Security Intern",
        description:
          "Assist with vulnerability assessments and secure coding reviews.",
        domain: "Cybersecurity",
        location: "Hyderabad",
        stipend: 16000,
        duration: 6,
        publishDurationDays: 50,
        maxInterns: 2,
        experienceLevel: "intermediate",
        skills: ["OWASP", "Linux", "Python", "Git"],
      },
    ],
  },
];

async function resetAndSeed() {
  console.log("Clearing existing data...");
  await db.delete(applications);
  await db.delete(internships);
  await db.delete(users);

  console.log("Seeding companies and internships...");
  for (const company of companies) {
    const [createdCompany] = await db
      .insert(users)
      .values({
        username: company.username,
        password: company.password,
        role: "company",
        name: company.name,
        email: company.email,
        companyName: company.companyName,
        companyDescription: company.companyDescription,
        skills: [],
        domain: null,
        location: null,
        expectedStipend: null,
        duration: null,
        experienceLevel: null,
      })
      .returning();

    await db.insert(internships).values(
      company.internships.map((internship) => ({
        companyId: createdCompany.id,
        ...internship,
        isActive: true,
      })),
    );
  }

  console.log("Reset and seeding complete.");
  console.log("Company login emails (password for all: 123456789):");
  for (const company of companies) {
    console.log(`- ${company.email}`);
  }
}

resetAndSeed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Reset/seed failed:", error);
    process.exit(1);
  });
