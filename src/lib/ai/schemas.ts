import { z } from "zod";

const skillList = z.array(z.string().trim().min(1).max(60)).max(40);

export const analysisSchema = z.object({
  existing_skills: skillList,
  must_learn: skillList,
  should_learn: skillList,
  can_learn: skillList,
  identified_gap: z.string().trim().min(10).max(700),
});

export const milestoneSchema = z.object({
  timeline: z.string().trim().min(1).max(40),
  learning_focus: z.string().trim().min(1).max(140),
  suggested_activity: z.string().trim().min(1).max(500),
  skills: z.array(z.string().trim().min(1).max(60)).max(12).optional().default([]),
  deliverable: z.string().trim().max(240).optional().default(""),
});

export const roadmapSchema = z.object({
  summary: z.string().trim().min(10).max(700),
  milestones: z.array(milestoneSchema).min(1).max(16),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2).max(100),
  level: z.enum(["Beginner", "Intermediate", "Advanced"]),
  description: z.string().trim().min(20).max(700),
  tech_stack: z.array(z.string().trim().min(1).max(50)).min(1).max(10),
  outcomes: z.array(z.string().trim().min(1).max(160)).min(1).max(6),
  estimated_hours: z.number().int().min(1).max(500),
});

export const projectsSchema = z.object({
  projects: z.array(projectSchema).length(3),
});

export const generateInputSchema = z.object({
  full_name: z.string().trim().min(1).max(80),
  education: z.string().trim().max(140),
  current_skills: z.array(z.string().trim().min(1).max(60)).max(40),
  interests: z.array(z.string().trim().min(1).max(60)).max(24),
  target_role: z.string().trim().min(2).max(90),
  weekly_hours: z.number().int().min(1).max(60),
  timeline_weeks: z.number().int().min(2).max(52),
  email: z.string().trim().email().max(160).optional(),
});

export const roadmapRequestSchema = generateInputSchema.extend({
  analysis: analysisSchema,
});

export const projectsRequestSchema = roadmapRequestSchema;

export type GenerateInput = z.infer<typeof generateInputSchema>;
