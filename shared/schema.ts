import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Task priority levels
export const taskPriorityValues = ["low", "medium", "high", "urgent"] as const;
export type TaskPriority = typeof taskPriorityValues[number];

// Task status values
export const taskStatusValues = ["new", "in_progress", "under_review", "on_hold", "completed"] as const;
export type TaskStatus = typeof taskStatusValues[number];

// Task category values
export const taskCategoryValues = ["development", "design", "marketing", "research", "support", "other"] as const;
export type TaskCategory = typeof taskCategoryValues[number];

// Task schema for in-memory storage
export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: TaskCategory;
  assignee: string;
  dueDate: string;
  createdAt: string;
  estimatedHours: number;
  completedAt?: string;
  tags: string[];
}

export const insertTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().max(2000).optional().default(""),
  status: z.enum(taskStatusValues).default("new"),
  priority: z.enum(taskPriorityValues).default("medium"),
  category: z.enum(taskCategoryValues).default("other"),
  assignee: z.string().min(1, "Assignee is required"),
  dueDate: z.string().min(1, "Due date is required"),
  estimatedHours: z.number().min(0).default(0),
  tags: z.array(z.string()).default([]),
});

export type InsertTask = z.infer<typeof insertTaskSchema>;

// Team member interface
export interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  tasksAssigned: number;
  tasksCompleted: number;
}
