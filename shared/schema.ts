import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default('student'),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  
  // Student fields
  skills: text("skills").array(),
  domain: text("domain"),
  location: text("location"),
  expectedStipend: integer("expected_stipend"),
  duration: integer("duration"),
  experienceLevel: text("experience_level"),
  
  // Company fields
  companyName: text("company_name"),
  companyDescription: text("company_description"),
});

export const internships = pgTable("internships", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  domain: text("domain").notNull(),
  location: text("location").notNull(),
  stipend: integer("stipend").notNull(),
  duration: integer("duration").notNull(),
  experienceLevel: text("experience_level").notNull(),
  skills: text("skills").array().notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const applications = pgTable("applications", {
  id: serial("id").primaryKey(),
  internshipId: integer("internship_id").notNull(),
  studentId: integer("student_id").notNull(),
  status: text("status").notNull().default('pending'),
  matchScore: integer("match_score").notNull(),
  appliedAt: timestamp("applied_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertInternshipSchema = createInsertSchema(internships).omit({ id: true, createdAt: true });
export const insertApplicationSchema = createInsertSchema(applications).omit({ id: true, appliedAt: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Internship = typeof internships.$inferSelect;
export type InsertInternship = z.infer<typeof insertInternshipSchema>;

export type Application = typeof applications.$inferSelect;
export type InsertApplication = z.infer<typeof insertApplicationSchema>;

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string(),
});
export type LoginInput = z.infer<typeof loginSchema>;

export type UpdateUserRequest = Partial<InsertUser>;
export type UpdateInternshipRequest = Partial<InsertInternship>;
export type UpdateApplicationRequest = Partial<InsertApplication>;
