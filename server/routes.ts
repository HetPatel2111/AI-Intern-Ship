import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import createMemoryStore from "memorystore";
import multer from "multer";
import { PDFParse } from "pdf-parse";

const MemoryStore = createMemoryStore(session);
const resumeUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});
type SkillPattern = { skill: string; aliases: string[] };
const SKILL_PATTERNS: SkillPattern[] = [
  { skill: "JavaScript", aliases: ["javascript", "js"] },
  { skill: "TypeScript", aliases: ["typescript", "ts"] },
  { skill: "React", aliases: ["react", "react.js", "reactjs"] },
  { skill: "Next.js", aliases: ["next.js", "nextjs"] },
  { skill: "Vue", aliases: ["vue", "vue.js", "vuejs"] },
  { skill: "Angular", aliases: ["angular"] },
  { skill: "Node.js", aliases: ["node.js", "nodejs"] },
  { skill: "Express", aliases: ["express", "express.js"] },
  { skill: "Python", aliases: ["python"] },
  { skill: "Django", aliases: ["django"] },
  { skill: "Flask", aliases: ["flask"] },
  { skill: "FastAPI", aliases: ["fastapi"] },
  { skill: "Java", aliases: ["java"] },
  { skill: "Spring Boot", aliases: ["spring boot", "springboot"] },
  { skill: "C++", aliases: ["c++", "cpp"] },
  { skill: "C#", aliases: ["c#", "csharp", ".net", "dotnet"] },
  { skill: "Go", aliases: ["golang", "go"] },
  { skill: "Rust", aliases: ["rust"] },
  { skill: "SQL", aliases: ["sql"] },
  { skill: "PostgreSQL", aliases: ["postgresql", "postgres"] },
  { skill: "MySQL", aliases: ["mysql"] },
  { skill: "MongoDB", aliases: ["mongodb", "mongo"] },
  { skill: "Redis", aliases: ["redis"] },
  { skill: "HTML", aliases: ["html", "html5"] },
  { skill: "CSS", aliases: ["css", "css3"] },
  { skill: "Tailwind CSS", aliases: ["tailwind", "tailwindcss"] },
  { skill: "Bootstrap", aliases: ["bootstrap"] },
  { skill: "Git", aliases: ["git"] },
  { skill: "GitHub", aliases: ["github"] },
  { skill: "Docker", aliases: ["docker"] },
  { skill: "Kubernetes", aliases: ["kubernetes", "k8s"] },
  { skill: "AWS", aliases: ["aws", "amazon web services"] },
  { skill: "Azure", aliases: ["azure"] },
  { skill: "GCP", aliases: ["gcp", "google cloud"] },
  { skill: "REST API", aliases: ["rest api", "restful api"] },
  { skill: "GraphQL", aliases: ["graphql"] },
  { skill: "Jest", aliases: ["jest"] },
  { skill: "Cypress", aliases: ["cypress"] },
  { skill: "Playwright", aliases: ["playwright"] },
  { skill: "Selenium", aliases: ["selenium"] },
  { skill: "Pandas", aliases: ["pandas"] },
  { skill: "NumPy", aliases: ["numpy"] },
  { skill: "Scikit-learn", aliases: ["scikit-learn", "sklearn"] },
  { skill: "TensorFlow", aliases: ["tensorflow"] },
  { skill: "PyTorch", aliases: ["pytorch"] },
  { skill: "Machine Learning", aliases: ["machine learning", "ml"] },
  { skill: "NLP", aliases: ["nlp", "natural language processing"] },
  { skill: "Power BI", aliases: ["power bi", "powerbi"] },
  { skill: "Tableau", aliases: ["tableau"] },
  { skill: "Figma", aliases: ["figma"] },
  { skill: "Chemical Engineering", aliases: ["chemical engineering", "chem eng", "chemical process"] },
  { skill: "Petrochemical Operations", aliases: ["petrochemical", "petrochemicals", "petrochemical operations", "petro chemical"] },
  { skill: "Process Engineering", aliases: ["process engineering", "process design", "process operations"] },
  { skill: "Process Safety", aliases: ["process safety", "psm", "hazop"] },
  { skill: "Quality Control", aliases: ["quality control", "qc"] },
  { skill: "Quality Assurance", aliases: ["quality assurance", "qa"] },
  { skill: "Laboratory Testing", aliases: ["laboratory testing", "lab testing", "lab analysis"] },
  { skill: "Production Planning", aliases: ["production planning", "production scheduling"] },
  { skill: "Operations", aliases: ["operations", "operations management"] },
  { skill: "Supply Chain", aliases: ["supply chain", "supply chain management", "scm"] },
  { skill: "Logistics", aliases: ["logistics", "inventory", "warehouse operations"] },
  { skill: "Procurement", aliases: ["procurement", "sourcing", "vendor management"] },
  { skill: "Regulatory Compliance", aliases: ["regulatory compliance", "compliance", "sop"] },
  { skill: "Environment Health Safety", aliases: ["ehs", "hse", "environment health safety", "environment, health and safety"] },
  { skill: "Finance", aliases: ["finance", "financial analysis"] },
  { skill: "Banking", aliases: ["banking", "retail banking", "credit analysis"] },
  { skill: "Insurance", aliases: ["insurance", "underwriting", "claims processing"] },
];

const TECH_SKILL_HINTS = [
  "js", "javascript", "typescript", "react", "next", "vue", "angular",
  "node", "express", "python", "java", "kotlin", "swift", "go", "golang",
  "rust", "c++", "cpp", "c#", "dotnet", ".net", "php", "ruby", "rails",
  "sql", "nosql", "postgres", "postgresql", "mysql", "mongodb", "redis",
  "sqlite", "oracle", "firebase", "supabase", "prisma", "drizzle",
  "docker", "kubernetes", "k8s", "aws", "azure", "gcp", "linux", "git",
  "github", "gitlab", "bitbucket", "jenkins", "ci/cd", "terraform",
  "ansible", "nginx", "graphql", "rest", "api", "microservices",
  "html", "css", "tailwind", "bootstrap", "sass", "webpack", "vite",
  "jest", "cypress", "playwright", "selenium", "pytest", "junit",
  "pandas", "numpy", "scikit", "sklearn", "tensorflow", "pytorch",
  "nlp", "machine learning", "ml", "ai", "llm", "langchain", "power bi", "tableau"
];

const NON_TECH_SKILL_HINTS = [
  "chemical", "petrochemical", "process", "quality", "laboratory", "lab", "production",
  "operations", "supply chain", "scm", "logistics", "inventory", "procurement",
  "sourcing", "vendor", "compliance", "regulatory", "ehs", "hse", "safety",
  "finance", "banking", "insurance", "claims", "underwriting"
];

const NON_SKILL_TOKENS = new Set([
  "internship",
  "internships",
  "interenship",
  "interen ship",
  "date",
  "dates",
  "dob",
  "birth date",
  "joining date",
  "education",
  "experience",
  "editing",
  "x",
  "xi",
  "xii",
]);

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function countMatches(text: string, term: string): number {
  const pattern = new RegExp(`(^|[^a-z0-9+#.])${escapeRegExp(term)}([^a-z0-9+#.]|$)`, "gi");
  return text.match(pattern)?.length || 0;
}

function toTitleLikeSkill(input: string): string {
  return input
    .split(/\s+/)
    .map((word) => {
      if (!word) return word;
      if (word.length <= 3 && /^[a-z]+$/i.test(word)) return word.toUpperCase();
      return word[0].toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

function normalizeSkillToken(input: string): string {
  return input
    .replace(/\([^)]*\)/g, " ") // remove bracketed notes like "(basic)"
    .replace(/^[^a-z0-9+#.]+|[^a-z0-9+#.]+$/gi, "")
    .replace(/[^a-z0-9+#.\s-]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isDateLikeToken(token: string): boolean {
  const value = token.toLowerCase().trim();
  if (!value) return false;

  // Numeric formats: 12/10/2025, 2025-10-12, 12.10.2025
  if (/^\d{1,4}[\/.-]\d{1,2}([\/.-]\d{1,4})?$/.test(value)) return true;

  // Contains year-like number with separators/text
  if (/\b(19|20)\d{2}\b/.test(value) && /[\/.-]|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/.test(value)) {
    return true;
  }

  // Month-name based dates: jan 2024, march 12, 2025
  if (/\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\b/.test(value)) {
    if (/\b\d{1,2}(st|nd|rd|th)?\b/.test(value) || /\b(19|20)\d{2}\b/.test(value)) return true;
  }

  return false;
}

function getSkillsFocusedText(text: string): string {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((line) => /(skills|technical skills|technologies|tech stack)/i.test(line));
  if (start === -1) return "";
  return lines.slice(start, start + 20).join("\n").toLowerCase();
}

function looksLikeTechSkill(token: string): boolean {
  const normalized = token.toLowerCase().trim();
  if (!normalized) return false;
  if (NON_SKILL_TOKENS.has(normalized)) return false;
  if (isDateLikeToken(normalized)) return false;
  if (/^[ivxlcdm]+$/i.test(normalized)) return false; // roman numerals like XII

  // reject obvious soft-skill / generic tokens
  if (/(communication|leadership|teamwork|problem solving|adaptability|hardworking|quick learner)/i.test(normalized)) {
    return false;
  }

  if (SKILL_PATTERNS.some(({ aliases }) => aliases.some((alias) => alias.toLowerCase() === normalized))) {
    return true;
  }
  if (TECH_SKILL_HINTS.some((hint) => normalized.includes(hint))) return true;
  if (NON_TECH_SKILL_HINTS.some((hint) => normalized.includes(hint))) return true;
  return false;
}

function canonicalizeSkillToken(token: string): string {
  const normalized = token.toLowerCase().trim();
  for (const { skill, aliases } of SKILL_PATTERNS) {
    if (aliases.some((alias) => alias.toLowerCase() === normalized)) return skill;
  }
  return toTitleLikeSkill(token);
}

function extractRawSectionSkills(text: string): string[] {
  const section = getSkillsFocusedText(text);
  if (!section) return [];

  const splitTokens = section
    .replace(/\r?\n/g, ",")
    .split(/[|,;/•·]/g)
    .map((token) => token.trim().toLowerCase())
    .map(normalizeSkillToken)
    .map((token) => token.replace(/^[\-\s]+|[\-\s]+$/g, ""))
    .map((token) => token.replace(/\s+/g, " "))
    .filter(Boolean);

  const filtered = splitTokens.filter((token) => {
    if (token.length < 2 || token.length > 40) return false;
    if (/^(skills|technical skills|technologies|tech stack|tools|languages)$/i.test(token)) return false;
    if (!/[a-z0-9]/i.test(token)) return false;
    if (!looksLikeTechSkill(token)) return false;
    return true;
  });

  return Array.from(new Set(filtered.map(canonicalizeSkillToken)));
}

function extractSkillsFromText(text: string): string[] {
  if (!text || !text.trim()) return [];

  const normalized = text.toLowerCase();
  const asciiLikeChars = normalized.match(/[a-z0-9\s.,;:()\-_/+#@]/g)?.length || 0;
  const printableRatio = asciiLikeChars / normalized.length;
  if (printableRatio < 0.55) return [];

  const skillsSection = getSkillsFocusedText(text);
  const scored: Array<{ skill: string; score: number }> = [];

  for (const { skill, aliases } of SKILL_PATTERNS) {
    let score = 0;
    for (const alias of aliases) {
      score += countMatches(normalized, alias);
      if (skillsSection) score += countMatches(skillsSection, alias) * 2;
    }
    if (score > 0) {
      scored.push({ skill, score });
    }
  }

  const matchedSkills = scored
    .sort((a, b) => b.score - a.score || a.skill.localeCompare(b.skill))
    .map((item) => item.skill);

  // Merge dictionary-based matches with explicit skills section tokens
  // to avoid dropping skills that are not in SKILL_PATTERNS.
  const sectionSkills = extractRawSectionSkills(text);
  return Array.from(new Set([...matchedSkills, ...sectionSkills])).slice(0, 50);
}

function calculateMatchScore(student: any, internship: any): number {
  if (student.role !== 'student') return 0;
  let score = 0;
  if (student.skills && internship.skills && student.skills.length > 0) {
    const studentSkills = student.skills.map((s: string) => s.toLowerCase());
    const matched = internship.skills.filter((s: string) => studentSkills.includes(s.toLowerCase()));
    score += (matched.length / internship.skills.length) * 40;
  }
  if (student.domain && internship.domain && student.domain.toLowerCase() === internship.domain.toLowerCase()) score += 25;
  if (student.location && internship.location && student.location.toLowerCase() === internship.location.toLowerCase()) score += 15;
  if (student.expectedStipend !== null && student.expectedStipend <= internship.stipend) score += 10;
  if (student.experienceLevel === internship.experienceLevel) score += 10;
  return Math.min(Math.round(score), 100);
}

function normalizeDomain(value?: string | null): string {
  return (value || "").toLowerCase().trim();
}

function domainTokens(value?: string | null): string[] {
  return normalizeDomain(value)
    .split(/[^a-z0-9]+/g)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3);
}

function isRoleSpecificInternship(student: any, internship: any): boolean {
  const studentDomain = normalizeDomain(student?.domain);
  const internshipDomain = normalizeDomain(internship?.domain);
  const internshipTitle = normalizeDomain(internship?.title);

  if (!studentDomain) return true;

  if (
    internshipDomain === studentDomain ||
    internshipDomain.includes(studentDomain) ||
    studentDomain.includes(internshipDomain)
  ) {
    return true;
  }

  const studentTokens = domainTokens(studentDomain);
  if (studentTokens.length === 0) return false;

  const internshipText = `${internshipDomain} ${internshipTitle}`;
  return studentTokens.some((token) => internshipText.includes(token));
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // Session setup for mock auth
  app.use(session({
    cookie: { maxAge: 86400000 },
    store: new MemoryStore({ checkPeriod: 86400000 }),
    resave: false,
    saveUninitialized: false,
    secret: process.env.SESSION_SECRET || 'internship-secret'
  }));

  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session?.userId) return res.status(401).json({ message: "Not authenticated" });
    next();
  };

  app.post(api.resume.extract.path, async (req, res) => {
    try {
      const { text } = api.resume.extract.input.parse(req.body);
      const skills = extractSkillsFromText(text);
      return res.json({ skills });
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      return res.status(500).json({ message: "Failed to extract skills" });
    }
  });

  app.post(api.resume.extractFile.path, resumeUpload.single("resume"), async (req, res) => {
    try {
      const file = req.file;
      if (!file) return res.status(400).json({ message: "Resume file is required" });

      const ext = file.originalname.split(".").pop()?.toLowerCase() || "";
      let text = "";

      if (ext === "pdf") {
        const parser = new PDFParse({ data: file.buffer });
        const parsed = await parser.getText();
        await parser.destroy();
        text = parsed.text || "";
      } else if (ext === "txt" || ext === "md") {
        text = file.buffer.toString("utf-8");
      } else {
        return res.status(400).json({ message: "Only PDF or TXT resume files are supported" });
      }

      const skills = extractSkillsFromText(text);
      return res.json({ skills });
    } catch (err) {
      return res.status(400).json({ message: "Failed to parse resume file" });
    }
  });

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const normalizedInput = {
        ...input,
        username: input.username.trim(),
        email: input.email.trim().toLowerCase(),
      };

      const existing = await storage.getUserByUsername(normalizedInput.username);
      if (existing) return res.status(400).json({ message: "Username already exists" });
      const existingEmail = await storage.getUserByEmail(normalizedInput.email);
      if (existingEmail) return res.status(400).json({ message: "Email already exists" });
      const user = await storage.createUser(normalizedInput);
      (req.session as any).userId = user.id;
      res.status(201).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      const dbErr = err as { code?: string; message?: string };
      if (dbErr.code === "23505") {
        const detail = (dbErr.message || "").toLowerCase();
        if (detail.includes("email")) return res.status(400).json({ message: "Email already exists" });
        if (detail.includes("username")) return res.status(400).json({ message: "Username already exists" });
        return res.status(400).json({ message: "User already exists" });
      }
      if (dbErr.code === "42P01") {
        return res.status(500).json({
          message: "Database tables are missing. Run: npm run db:push",
        });
      }
      if (dbErr.code === "ECONNREFUSED") {
        return res.status(500).json({
          message: "Cannot connect to database. Ensure PostgreSQL is running.",
        });
      }
      res.status(500).json({ message: dbErr.message || "Server error" });
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      const normalizedEmail = input.email.trim().toLowerCase();
      const user = await storage.getUserByEmail(normalizedEmail);
      if (!user || user.password !== input.password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      (req.session as any).userId = user.id;
      res.json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      const dbErr = err as { code?: string; message?: string };
      if (dbErr.code === "42P01") {
        return res.status(500).json({
          message: "Database tables are missing. Run: npm run db:push",
        });
      }
      if (dbErr.code === "ECONNREFUSED") {
        return res.status(500).json({
          message: "Cannot connect to database. Ensure PostgreSQL is running.",
        });
      }
      return res.status(500).json({ message: dbErr.message || "Server error" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out" });
    });
  });

  app.get(api.auth.me.path, async (req, res) => {
    const userId = (req.session as any)?.userId;
    if (!userId) return res.status(401).json({ message: "Not authenticated" });
    const user = await storage.getUser(userId);
    if (!user) return res.status(401).json({ message: "User not found" });
    res.json(user);
  });

  app.put(api.users.update.path, requireAuth, async (req, res) => {
    try {
      const input = api.users.update.input.parse(req.body);
      const updated = await storage.updateUser(Number(req.params.id), input);
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: "Update failed" });
    }
  });

  app.get(api.internships.list.path, async (req, res) => {
    const userId = (req.session as any)?.userId;
    if (userId) {
      const user = await storage.getUser(userId);
      if (user?.role === 'company') {
        const companyInternships = await storage.getInternshipsByCompany(userId);
        return res.json(companyInternships);
      }
    }
    const all = await storage.getInternships();
    res.json(all);
  });

  app.get(api.internships.get.path, async (req, res) => {
    const internship = await storage.getInternship(Number(req.params.id));
    if (!internship) return res.status(404).json({ message: "Not found" });
    res.json(internship);
  });

  app.post(api.internships.create.path, requireAuth, async (req, res) => {
    try {
      const userId = (req.session as any).userId;
      const user = await storage.getUser(userId);
      if (user?.role !== 'company') return res.status(401).json({ message: "Only companies can create internships" });
      
      const input = api.internships.create.input.parse(req.body);
      const internship = await storage.createInternship({ ...input, companyId: userId });
      res.status(201).json(internship);
    } catch (err) {
      res.status(400).json({ message: "Create failed" });
    }
  });

  app.put(api.internships.update.path, requireAuth, async (req, res) => {
    try {
      const input = api.internships.update.input.parse(req.body);
      const updated = await storage.updateInternship(Number(req.params.id), input);
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: "Update failed" });
    }
  });

  app.get(api.internships.recommendations.path, async (req, res) => {
    const studentId = Number(req.params.studentId);
    const student = await storage.getUser(studentId);
    if (!student || student.role !== 'student') return res.status(404).json({ message: "Student not found" });

    const allInternships = await storage.getInternships();
    const strictMatches = allInternships.filter((internship) =>
      isRoleSpecificInternship(student, internship),
    );
    const candidateInternships = strictMatches.length > 0 ? strictMatches : allInternships;

    const scored = candidateInternships.map(internship => ({
      ...internship,
      matchScore: calculateMatchScore(student, internship)
    })).sort((a, b) => b.matchScore - a.matchScore);

    const withCompanyNames = await Promise.all(scored.map(async s => {
      const company = await storage.getUser(s.companyId);
      return { ...s, companyName: company?.companyName || 'Unknown Company' };
    }));

    res.json(withCompanyNames.slice(0, 5));
  });

  app.get(api.applications.list.path, requireAuth, async (req, res) => {
    const userId = (req.session as any).userId;
    const user = await storage.getUser(userId);
    
    if (user?.role === 'student') {
      const apps = await storage.getApplicationsByStudent(userId);
      return res.json(apps);
    } else if (user?.role === 'company') {
      const internships = await storage.getInternshipsByCompany(userId);
      const allApps = [];
      for (const internship of internships) {
        const apps = await storage.getApplicationsByInternship(internship.id);
        allApps.push(...apps.map(a => ({...a, internship})));
      }
      return res.json(allApps);
    }
    res.json([]);
  });

  app.post(api.applications.create.path, requireAuth, async (req, res) => {
    try {
      const userId = (req.session as any).userId;
      const user = await storage.getUser(userId);
      if (user?.role !== 'student') return res.status(401).json({ message: "Only students can apply" });
      
      const input = api.applications.create.input.parse(req.body);
      const internship = await storage.getInternship(input.internshipId);
      const score = (user && internship) ? calculateMatchScore(user, internship) : 0;

      const app = await storage.createApplication({ ...input, matchScore: score, studentId: userId });
      res.status(201).json(app);
    } catch (err) {
      res.status(400).json({ message: "Create failed" });
    }
  });

  app.patch(api.applications.updateStatus.path, requireAuth, async (req, res) => {
    try {
      const { status } = req.body;
      const updated = await storage.updateApplicationStatus(Number(req.params.id), status);
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: "Update failed" });
    }
  });

  // Basic DB seeder
  app.post('/api/seed', async (req, res) => {
    try {
      const internships = await storage.getInternships();
      if (internships.length === 0) {
        // Create dummy company
        const company = await storage.createUser({
          username: 'techcorp',
          password: 'password',
          role: 'company',
          name: 'Tech Corp Admin',
          email: 'admin@techcorp.com',
          companyName: 'Tech Corp',
          companyDescription: 'Leading tech innovator',
          skills: [], domain: null, location: null, expectedStipend: null, duration: null, experienceLevel: null
        });

        // Create dummy internships
        await storage.createInternship({
          companyId: company.id,
          title: 'Frontend Developer Intern',
          description: 'Work on React projects',
          domain: 'Software Engineering',
          location: 'Remote',
          stipend: 5000,
          duration: 3,
          experienceLevel: 'beginner',
          skills: ['React', 'JavaScript', 'CSS'],
          isActive: true
        });

        await storage.createInternship({
          companyId: company.id,
          title: 'Backend Engineer Intern',
          description: 'Node.js and Postgres',
          domain: 'Software Engineering',
          location: 'New York',
          stipend: 8000,
          duration: 6,
          experienceLevel: 'intermediate',
          skills: ['Node.js', 'PostgreSQL', 'TypeScript'],
          isActive: true
        });
      }
      res.json({ message: 'Seeded' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Seed failed' });
    }
  });

  return httpServer;
}
