import { pgTable, text, serial, integer, varchar, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export * from "./models/auth";

export const departments = pgTable("departments", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  description: text("description"),
  color: varchar("color", { length: 7 }).default("#3B82F6"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertDepartmentSchema = createInsertSchema(departments).omit({ id: true, createdAt: true });
export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;
export type Department = typeof departments.$inferSelect;

export const teamMembers = pgTable("team_members", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }),
  role: varchar("role", { length: 100 }),
  departmentId: integer("department_id").references(() => departments.id),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTeamMemberSchema = createInsertSchema(teamMembers).omit({ id: true, createdAt: true });
export type InsertTeamMember = z.infer<typeof insertTeamMemberSchema>;
export type TeamMember = typeof teamMembers.$inferSelect;

export const issues = pgTable("issues", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  departmentId: integer("department_id").references(() => departments.id),
  reportedBy: varchar("reported_by", { length: 100 }),
  assigneeId: integer("assignee_id").references(() => teamMembers.id),
  priority: varchar("priority", { length: 20 }).notNull().default("medium"),
  status: varchar("status", { length: 30 }).notNull().default("open"),
  category: varchar("category", { length: 50 }),
  rootCauseId: integer("root_cause_id").references(() => rootCauses.id),
  resolution: text("resolution"),
  estimatedHours: integer("estimated_hours").default(1),
  createdById: varchar("created_by_id", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const insertIssueSchema = createInsertSchema(issues).omit({ id: true, createdAt: true });
export type InsertIssue = z.infer<typeof insertIssueSchema>;
export type Issue = typeof issues.$inferSelect;

export const rootCauses = pgTable("root_causes", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 50 }),
  occurrenceCount: integer("occurrence_count").default(1),
  preventiveMeasure: text("preventive_measure"),
  isResolved: boolean("is_resolved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertRootCauseSchema = createInsertSchema(rootCauses).omit({ id: true, createdAt: true });
export type InsertRootCause = z.infer<typeof insertRootCauseSchema>;
export type RootCause = typeof rootCauses.$inferSelect;

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  departmentId: integer("department_id").references(() => departments.id),
  requestedBy: varchar("requested_by", { length: 100 }),
  assigneeId: integer("assignee_id").references(() => teamMembers.id),
  priority: varchar("priority", { length: 20 }).notNull().default("medium"),
  phase: varchar("phase", { length: 50 }).notNull().default("system_gathering"),
  requirements: text("requirements"),
  estimatedHours: integer("estimated_hours").default(1),
  createdById: varchar("created_by_id", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const insertProjectSchema = createInsertSchema(projects).omit({ id: true, createdAt: true });
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;

export const issueRelations = relations(issues, ({ one }) => ({
  department: one(departments, { fields: [issues.departmentId], references: [departments.id] }),
  assignee: one(teamMembers, { fields: [issues.assigneeId], references: [teamMembers.id] }),
  rootCause: one(rootCauses, { fields: [issues.rootCauseId], references: [rootCauses.id] }),
}));

export const projectRelations = relations(projects, ({ one }) => ({
  department: one(departments, { fields: [projects.departmentId], references: [departments.id] }),
  assignee: one(teamMembers, { fields: [projects.assigneeId], references: [teamMembers.id] }),
}));

export const teamMemberRelations = relations(teamMembers, ({ one }) => ({
  department: one(departments, { fields: [teamMembers.departmentId], references: [departments.id] }),
}));

export const PROJECT_PHASES = [
  { id: "system_gathering", name: "System Gathering", order: 1 },
  { id: "development", name: "Development", order: 2 },
  { id: "testing_security", name: "Testing & Security", order: 3 },
  { id: "deployment", name: "Deployment", order: 4 },
  { id: "review", name: "Requirements Review", order: 5 },
  { id: "stakeholder_notification", name: "Stakeholder Notification", order: 6 },
  { id: "completed", name: "Completed", order: 7 },
] as const;

export const ISSUE_STATUSES = ["open", "in_progress", "resolved", "closed"] as const;
export const PRIORITIES = ["low", "medium", "high", "urgent"] as const;
