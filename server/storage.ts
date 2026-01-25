import { type User, type InsertUser, type Task, type InsertTask } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getAllTasks(): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<InsertTask & { completedAt?: string }>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private tasks: Map<string, Task>;

  constructor() {
    this.users = new Map();
    this.tasks = new Map();
    this.seedTasks();
  }

  private seedTasks() {
    const now = new Date();
    const seedData: Array<Omit<Task, "id" | "createdAt">> = [
      {
        title: "Design System Implementation",
        description: "Create a comprehensive design system with reusable components, color tokens, and typography scales.",
        status: "in_progress",
        priority: "high",
        category: "design",
        assignee: "Sarah Chen",
        dueDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        estimatedHours: 40,
        tags: ["design", "ui", "components"],
      },
      {
        title: "API Integration Testing",
        description: "Write comprehensive integration tests for all API endpoints and ensure proper error handling.",
        status: "under_review",
        priority: "medium",
        category: "development",
        assignee: "Alex Johnson",
        dueDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        estimatedHours: 24,
        tags: ["testing", "api", "backend"],
      },
      {
        title: "User Onboarding Flow",
        description: "Design and implement a smooth onboarding experience for new users.",
        status: "new",
        priority: "urgent",
        category: "development",
        assignee: "Maria Garcia",
        dueDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        estimatedHours: 32,
        tags: ["ux", "onboarding", "frontend"],
      },
      {
        title: "Performance Optimization",
        description: "Analyze and optimize application performance, focusing on load times and memory usage.",
        status: "completed",
        priority: "high",
        category: "development",
        assignee: "David Kim",
        dueDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        estimatedHours: 20,
        completedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        tags: ["performance", "optimization"],
      },
      {
        title: "Marketing Campaign Launch",
        description: "Prepare and launch the Q1 marketing campaign across all channels.",
        status: "on_hold",
        priority: "medium",
        category: "marketing",
        assignee: "Emma Wilson",
        dueDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        estimatedHours: 60,
        tags: ["marketing", "campaign"],
      },
      {
        title: "Customer Support Training",
        description: "Create training materials and conduct sessions for the support team on new features.",
        status: "in_progress",
        priority: "low",
        category: "support",
        assignee: "James Brown",
        dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        estimatedHours: 16,
        tags: ["training", "support"],
      },
      {
        title: "Market Research Analysis",
        description: "Conduct comprehensive market research and compile findings into actionable insights.",
        status: "new",
        priority: "medium",
        category: "research",
        assignee: "Lisa Anderson",
        dueDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        estimatedHours: 30,
        tags: ["research", "analysis"],
      },
      {
        title: "Security Audit",
        description: "Perform a thorough security audit of the application and document vulnerabilities.",
        status: "new",
        priority: "urgent",
        category: "development",
        assignee: "Alex Johnson",
        dueDate: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        estimatedHours: 24,
        tags: ["security", "audit"],
      },
    ];

    seedData.forEach((taskData, index) => {
      const id = randomUUID();
      const createdAt = new Date(now.getTime() - (index + 1) * 24 * 60 * 60 * 1000).toISOString();
      this.tasks.set(id, { ...taskData, id, createdAt } as Task);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values());
  }

  async getTask(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const task: Task = {
      ...insertTask,
      id,
      createdAt: now,
      description: insertTask.description || "",
      tags: insertTask.tags || [],
    };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(id: string, updates: Partial<InsertTask & { completedAt?: string }>): Promise<Task | undefined> {
    const existing = this.tasks.get(id);
    if (!existing) return undefined;

    const updated: Task = {
      ...existing,
      ...updates,
    };
    this.tasks.set(id, updated);
    return updated;
  }

  async deleteTask(id: string): Promise<boolean> {
    return this.tasks.delete(id);
  }
}

export const storage = new MemStorage();
