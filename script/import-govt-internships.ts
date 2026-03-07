import "dotenv/config";
import fs from "fs";
import path from "path";
import { and, eq } from "drizzle-orm";
import { db } from "../server/db";
import { internships, users } from "../shared/schema";

type GovtInternship = {
  id: number;
  company: string;
  sector: string;
  location: string;
  stipend: number;
  duration_months: number;
  seats: number;
  skills: string[];
  description: string;
};

type GovtPayload = {
  source: string;
  portal: string;
  last_updated: string;
  total_companies: number;
  total_seats: number;
  internships: GovtInternship[];
};

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
}

async function ensureCompanyUser(company: string, internshipId: number) {
  const existing = await db
    .select()
    .from(users)
    .where(and(eq(users.role, "company"), eq(users.companyName, company)))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  const slug = slugify(company);
  const username = `gov_${slug}_${internshipId}`;
  const email = `${slug}.${internshipId}@govt-internships.local`;

  const [created] = await db
    .insert(users)
    .values({
      username,
      password: "123456789",
      role: "company",
      name: `${company} Internship Team`,
      email,
      skills: [],
      domain: null,
      location: null,
      expectedStipend: null,
      duration: null,
      experienceLevel: null,
      companyName: company,
      companyDescription: "Imported from PM Internship Scheme dataset.",
    })
    .returning();

  return created;
}

async function importData(jsonPath: string) {
  const absolutePath = path.resolve(jsonPath);
  const raw = fs.readFileSync(absolutePath, "utf8");
  const payload = JSON.parse(raw) as GovtPayload;

  let createdCompanies = 0;
  let createdInternships = 0;
  let skippedInternships = 0;

  const companyLines: string[] = [];
  companyLines.push("Government Internship Companies (Imported)");
  companyLines.push("==========================================");
  companyLines.push(`Source: ${payload.source}`);
  companyLines.push(`Portal: ${payload.portal}`);
  companyLines.push(`Last Updated: ${payload.last_updated}`);
  companyLines.push(`Total Companies in JSON: ${payload.total_companies}`);
  companyLines.push(`Total Seats in JSON: ${payload.total_seats}`);
  companyLines.push("");

  for (const item of payload.internships) {
    const before = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.role, "company"), eq(users.companyName, item.company)))
      .limit(1);

    const companyUser = await ensureCompanyUser(item.company, item.id);
    if (before.length === 0) {
      createdCompanies += 1;
    }

    const title = `PM Internship Program - ${item.sector}`;
    const existingInternship = await db
      .select({ id: internships.id })
      .from(internships)
      .where(
        and(
          eq(internships.companyId, companyUser.id),
          eq(internships.title, title),
          eq(internships.location, item.location),
          eq(internships.duration, item.duration_months),
        ),
      )
      .limit(1);

    if (existingInternship.length > 0) {
      skippedInternships += 1;
    } else {
      await db.insert(internships).values({
        companyId: companyUser.id,
        title,
        description: item.description,
        domain: item.sector,
        location: item.location,
        stipend: item.stipend,
        duration: item.duration_months,
        publishDurationDays: 365,
        maxInterns: item.seats,
        experienceLevel: "beginner",
        skills: item.skills,
        isActive: true,
      });
      createdInternships += 1;
    }

    companyLines.push(
      `${item.id}. ${item.company} | ${item.sector} | ${item.location} | seats=${item.seats}`,
    );
  }

  const outPath = path.resolve(process.cwd(), "GOVT_COMPANIES_REFERENCE.txt");
  fs.writeFileSync(outPath, `${companyLines.join("\n")}\n`, "utf8");

  console.log("Import complete.");
  console.log(`Companies created: ${createdCompanies}`);
  console.log(`Internships created: ${createdInternships}`);
  console.log(`Internships skipped (already existed): ${skippedInternships}`);
  console.log(`Company reference file: ${outPath}`);
}

const inputPath = process.argv[2];
if (!inputPath) {
  console.error("Usage: npx tsx script/import-govt-internships.ts <path-to-json>");
  process.exit(1);
}

importData(inputPath)
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Import failed:", error);
    process.exit(1);
  });
