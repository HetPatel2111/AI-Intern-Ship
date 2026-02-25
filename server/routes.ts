import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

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

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existing = await storage.getUserByUsername(input.username);
      if (existing) return res.status(400).json({ message: "Username already exists" });
      const user = await storage.createUser(input);
      (req.session as any).userId = user.id;
      res.status(201).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByUsername(input.username);
      if (!user || user.password !== input.password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      (req.session as any).userId = user.id;
      res.json(user);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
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
    const scored = allInternships.map(internship => ({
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