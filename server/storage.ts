import { 
  departments, teamMembers, issues, projects, rootCauses,
  type Department, type InsertDepartment,
  type TeamMember, type InsertTeamMember,
  type Issue, type InsertIssue,
  type Project, type InsertProject,
  type RootCause, type InsertRootCause,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  getDepartments(): Promise<Department[]>;
  getDepartment(id: number): Promise<Department | undefined>;
  createDepartment(data: InsertDepartment): Promise<Department>;
  updateDepartment(id: number, data: Partial<InsertDepartment>): Promise<Department | undefined>;
  deleteDepartment(id: number): Promise<boolean>;

  getTeamMembers(): Promise<TeamMember[]>;
  getTeamMember(id: number): Promise<TeamMember | undefined>;
  createTeamMember(data: InsertTeamMember): Promise<TeamMember>;
  updateTeamMember(id: number, data: Partial<InsertTeamMember>): Promise<TeamMember | undefined>;
  deleteTeamMember(id: number): Promise<boolean>;

  getIssues(): Promise<Issue[]>;
  getIssue(id: number): Promise<Issue | undefined>;
  createIssue(data: InsertIssue): Promise<Issue>;
  updateIssue(id: number, data: Partial<InsertIssue>): Promise<Issue | undefined>;
  deleteIssue(id: number): Promise<boolean>;

  getProjects(): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  createProject(data: InsertProject): Promise<Project>;
  updateProject(id: number, data: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: number): Promise<boolean>;

  getRootCauses(): Promise<RootCause[]>;
  getRootCause(id: number): Promise<RootCause | undefined>;
  createRootCause(data: InsertRootCause): Promise<RootCause>;
  updateRootCause(id: number, data: Partial<InsertRootCause>): Promise<RootCause | undefined>;
  deleteRootCause(id: number): Promise<boolean>;
  incrementRootCauseCount(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getDepartments(): Promise<Department[]> {
    return await db.select().from(departments).orderBy(departments.name);
  }

  async getDepartment(id: number): Promise<Department | undefined> {
    const [dept] = await db.select().from(departments).where(eq(departments.id, id));
    return dept;
  }

  async createDepartment(data: InsertDepartment): Promise<Department> {
    const [dept] = await db.insert(departments).values(data).returning();
    return dept;
  }

  async updateDepartment(id: number, data: Partial<InsertDepartment>): Promise<Department | undefined> {
    const [dept] = await db.update(departments).set(data).where(eq(departments.id, id)).returning();
    return dept;
  }

  async deleteDepartment(id: number): Promise<boolean> {
    const result = await db.delete(departments).where(eq(departments.id, id)).returning();
    return result.length > 0;
  }

  async getTeamMembers(): Promise<TeamMember[]> {
    return await db.select().from(teamMembers).orderBy(teamMembers.name);
  }

  async getTeamMember(id: number): Promise<TeamMember | undefined> {
    const [member] = await db.select().from(teamMembers).where(eq(teamMembers.id, id));
    return member;
  }

  async createTeamMember(data: InsertTeamMember): Promise<TeamMember> {
    const [member] = await db.insert(teamMembers).values(data).returning();
    return member;
  }

  async updateTeamMember(id: number, data: Partial<InsertTeamMember>): Promise<TeamMember | undefined> {
    const [member] = await db.update(teamMembers).set(data).where(eq(teamMembers.id, id)).returning();
    return member;
  }

  async deleteTeamMember(id: number): Promise<boolean> {
    const result = await db.delete(teamMembers).where(eq(teamMembers.id, id)).returning();
    return result.length > 0;
  }

  async getIssues(): Promise<Issue[]> {
    return await db.select().from(issues).orderBy(desc(issues.createdAt));
  }

  async getIssue(id: number): Promise<Issue | undefined> {
    const [issue] = await db.select().from(issues).where(eq(issues.id, id));
    return issue;
  }

  async createIssue(data: InsertIssue): Promise<Issue> {
    const [issue] = await db.insert(issues).values(data).returning();
    return issue;
  }

  async updateIssue(id: number, data: Partial<InsertIssue>): Promise<Issue | undefined> {
    const [issue] = await db.update(issues).set(data).where(eq(issues.id, id)).returning();
    return issue;
  }

  async deleteIssue(id: number): Promise<boolean> {
    const result = await db.delete(issues).where(eq(issues.id, id)).returning();
    return result.length > 0;
  }

  async getProjects(): Promise<Project[]> {
    return await db.select().from(projects).orderBy(desc(projects.createdAt));
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async createProject(data: InsertProject): Promise<Project> {
    const [project] = await db.insert(projects).values(data).returning();
    return project;
  }

  async updateProject(id: number, data: Partial<InsertProject>): Promise<Project | undefined> {
    const [project] = await db.update(projects).set(data).where(eq(projects.id, id)).returning();
    return project;
  }

  async deleteProject(id: number): Promise<boolean> {
    const result = await db.delete(projects).where(eq(projects.id, id)).returning();
    return result.length > 0;
  }

  async getRootCauses(): Promise<RootCause[]> {
    return await db.select().from(rootCauses).orderBy(desc(rootCauses.occurrenceCount));
  }

  async getRootCause(id: number): Promise<RootCause | undefined> {
    const [rc] = await db.select().from(rootCauses).where(eq(rootCauses.id, id));
    return rc;
  }

  async createRootCause(data: InsertRootCause): Promise<RootCause> {
    const [rc] = await db.insert(rootCauses).values(data).returning();
    return rc;
  }

  async updateRootCause(id: number, data: Partial<InsertRootCause>): Promise<RootCause | undefined> {
    const [rc] = await db.update(rootCauses).set(data).where(eq(rootCauses.id, id)).returning();
    return rc;
  }

  async deleteRootCause(id: number): Promise<boolean> {
    const result = await db.delete(rootCauses).where(eq(rootCauses.id, id)).returning();
    return result.length > 0;
  }

  async incrementRootCauseCount(id: number): Promise<void> {
    await db.update(rootCauses)
      .set({ occurrenceCount: sql`${rootCauses.occurrenceCount} + 1` })
      .where(eq(rootCauses.id, id));
  }
}

export const storage = new DatabaseStorage();
