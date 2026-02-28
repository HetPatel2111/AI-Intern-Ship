import { z } from 'zod';
import { insertUserSchema, insertInternshipSchema, insertApplicationSchema, loginSchema, users, internships, applications } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const internshipWithMatchSchema = z.custom<typeof internships.$inferSelect & { matchScore: number, companyName?: string }>();
export const applicationWithDetailsSchema = z.custom<typeof applications.$inferSelect & { 
  internship?: typeof internships.$inferSelect, 
  student?: typeof users.$inferSelect 
}>();

export const api = {
  resume: {
    extract: {
      method: 'POST' as const,
      path: '/api/resume/extract' as const,
      input: z.object({
        text: z.string().min(1),
      }),
      responses: {
        200: z.object({ skills: z.array(z.string()) }),
        400: errorSchemas.validation,
      }
    },
    extractFile: {
      method: 'POST' as const,
      path: '/api/resume/extract-file' as const,
      responses: {
        200: z.object({ skills: z.array(z.string()) }),
        400: errorSchemas.validation,
      }
    }
  },
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/auth/register' as const,
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: loginSchema,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: {
        200: z.object({ message: z.string() })
      }
    }
  },
  users: {
    update: {
      method: 'PUT' as const,
      path: '/api/users/:id' as const,
      input: insertUserSchema.partial(),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      }
    }
  },
  internships: {
    list: {
      method: 'GET' as const,
      path: '/api/internships' as const,
      responses: {
        200: z.array(z.custom<typeof internships.$inferSelect>()),
      }
    },
    get: {
      method: 'GET' as const,
      path: '/api/internships/:id' as const,
      responses: {
        200: z.custom<typeof internships.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/internships' as const,
      input: insertInternshipSchema,
      responses: {
        201: z.custom<typeof internships.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    update: {
      method: 'PUT' as const,
      path: '/api/internships/:id' as const,
      input: insertInternshipSchema.partial(),
      responses: {
        200: z.custom<typeof internships.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      }
    },
    recommendations: {
      method: 'GET' as const,
      path: '/api/internships/recommendations/:studentId' as const,
      responses: {
        200: z.array(internshipWithMatchSchema),
      }
    }
  },
  applications: {
    list: {
      method: 'GET' as const,
      path: '/api/applications' as const,
      responses: {
        200: z.array(applicationWithDetailsSchema),
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/applications' as const,
      input: insertApplicationSchema,
      responses: {
        201: z.custom<typeof applications.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/applications/:id/status' as const,
      input: z.object({ status: z.enum(['pending', 'accepted', 'rejected']) }),
      responses: {
        200: z.custom<typeof applications.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type AuthResponse = z.infer<typeof api.auth.login.responses[200]>;
export type InternshipResponse = z.infer<typeof api.internships.list.responses[200]>[0];
export type RecommendedInternshipResponse = z.infer<typeof api.internships.recommendations.responses[200]>[0];
export type ApplicationResponse = z.infer<typeof api.applications.list.responses[200]>[0];
