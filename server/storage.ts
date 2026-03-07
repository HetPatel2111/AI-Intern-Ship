import { db } from "./db";
import { users, internships, applications, type InsertUser, type User, type InsertInternship, type Internship, type InsertApplication, type Application, type UpdateUserRequest, type UpdateInternshipRequest, type UpdateApplicationRequest } from "@shared/schema";
import { eq, sql } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: UpdateUserRequest): Promise<User>;

  getInternships(): Promise<Internship[]>;
  getInternship(id: number): Promise<Internship | undefined>;
  getInternshipsByCompany(companyId: number): Promise<Internship[]>;
  createInternship(internship: InsertInternship): Promise<Internship>;
  updateInternship(id: number, updates: UpdateInternshipRequest): Promise<Internship>;

  getApplications(): Promise<(Application & { internship?: Internship, student?: User })[]>;
  getApplicationsByStudent(studentId: number): Promise<(Application & { internship?: Internship, student?: User })[]>;
  getApplicationsByInternship(internshipId: number): Promise<(Application & { internship?: Internship, student?: User })[]>;
  createApplication(application: InsertApplication): Promise<Application>;
  updateApplicationStatus(id: number, status: string): Promise<Application>;
  deleteApplication(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(sql`lower(${users.username}) = ${username.trim().toLowerCase()}`);
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(sql`lower(${users.email}) = ${email.trim().toLowerCase()}`);
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, updates: UpdateUserRequest): Promise<User> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }

  async getInternships(): Promise<Internship[]> {
    return await db.select().from(internships);
  }

  async getInternship(id: number): Promise<Internship | undefined> {
    const [internship] = await db.select().from(internships).where(eq(internships.id, id));
    return internship;
  }

  async getInternshipsByCompany(companyId: number): Promise<Internship[]> {
    return await db.select().from(internships).where(eq(internships.companyId, companyId));
  }

  async createInternship(internship: InsertInternship): Promise<Internship> {
    const [newInternship] = await db.insert(internships).values(internship).returning();
    return newInternship;
  }

  async updateInternship(id: number, updates: UpdateInternshipRequest): Promise<Internship> {
    const [internship] = await db.update(internships).set(updates).where(eq(internships.id, id)).returning();
    return internship;
  }

  async getApplications(): Promise<(Application & { internship?: Internship, student?: User })[]> {
    return await db.select().from(applications);
  }

  async getApplicationsByStudent(studentId: number): Promise<(Application & { internship?: Internship, student?: User })[]> {
    const results = await db.select({
      application: applications,
      internship: internships,
    })
    .from(applications)
    .innerJoin(internships, eq(applications.internshipId, internships.id))
    .where(eq(applications.studentId, studentId));
    
    return results.map(r => ({ ...r.application, internship: r.internship }));
  }

  async getApplicationsByInternship(internshipId: number): Promise<(Application & { internship?: Internship, student?: User })[]> {
    const results = await db.select({
      application: applications,
      student: users,
    })
    .from(applications)
    .innerJoin(users, eq(applications.studentId, users.id))
    .where(eq(applications.internshipId, internshipId));
    
    return results.map(r => ({ ...r.application, student: r.student }));
  }

  async createApplication(application: InsertApplication): Promise<Application> {
    const [newApp] = await db.insert(applications).values(application).returning();
    return newApp;
  }

  async updateApplicationStatus(id: number, status: string): Promise<Application> {
    const [app] = await db.update(applications).set({ status }).where(eq(applications.id, id)).returning();
    return app;
  }

  async deleteApplication(id: number): Promise<void> {
    await db.delete(applications).where(eq(applications.id, id));
  }
}

export const storage = new DatabaseStorage();
