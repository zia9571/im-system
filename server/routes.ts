import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { 
  insertDepartmentSchema, insertTeamMemberSchema, 
  insertIssueSchema, insertProjectSchema, insertRootCauseSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  app.get("/api/departments", async (req, res) => {
    try {
      const depts = await storage.getDepartments();
      res.json(depts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch departments" });
    }
  });

  app.post("/api/departments", isAuthenticated, async (req, res) => {
    try {
      const parsed = insertDepartmentSchema.parse(req.body);
      const dept = await storage.createDepartment(parsed);
      res.status(201).json(dept);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create department" });
    }
  });

  app.patch("/api/departments/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id as string);
      const parsed = insertDepartmentSchema.partial().parse(req.body);
      const dept = await storage.updateDepartment(id, parsed);
      if (!dept) return res.status(404).json({ error: "Department not found" });
      res.json(dept);
    } catch (error) {
      res.status(500).json({ error: "Failed to update department" });
    }
  });

  app.delete("/api/departments/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id as string);
      const deleted = await storage.deleteDepartment(id);
      if (!deleted) return res.status(404).json({ error: "Department not found" });
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete department" });
    }
  });

  app.get("/api/team-members", async (req, res) => {
    try {
      const members = await storage.getTeamMembers();
      res.json(members);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch team members" });
    }
  });

  app.post("/api/team-members", isAuthenticated, async (req, res) => {
    try {
      const parsed = insertTeamMemberSchema.parse(req.body);
      const member = await storage.createTeamMember(parsed);
      res.status(201).json(member);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create team member" });
    }
  });

  app.patch("/api/team-members/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id as string);
      const parsed = insertTeamMemberSchema.partial().parse(req.body);
      const member = await storage.updateTeamMember(id, parsed);
      if (!member) return res.status(404).json({ error: "Team member not found" });
      res.json(member);
    } catch (error) {
      res.status(500).json({ error: "Failed to update team member" });
    }
  });

  app.delete("/api/team-members/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id as string);
      const deleted = await storage.deleteTeamMember(id);
      if (!deleted) return res.status(404).json({ error: "Team member not found" });
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete team member" });
    }
  });

  app.get("/api/issues", async (req, res) => {
    try {
      const issuesList = await storage.getIssues();
      res.json(issuesList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch issues" });
    }
  });

  app.get("/api/issues/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id as string);
      const issue = await storage.getIssue(id);
      if (!issue) return res.status(404).json({ error: "Issue not found" });
      res.json(issue);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch issue" });
    }
  });

  app.post("/api/issues", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const parsed = insertIssueSchema.parse({ ...req.body, createdById: userId });
      const issue = await storage.createIssue(parsed);
      res.status(201).json(issue);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create issue" });
    }
  });

  app.patch("/api/issues/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id as string);
      const parsed = insertIssueSchema.partial().parse(req.body);
      const issue = await storage.updateIssue(id, parsed);
      if (!issue) return res.status(404).json({ error: "Issue not found" });
      res.json(issue);
    } catch (error) {
      res.status(500).json({ error: "Failed to update issue" });
    }
  });

  app.delete("/api/issues/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id as string);
      const deleted = await storage.deleteIssue(id);
      if (!deleted) return res.status(404).json({ error: "Issue not found" });
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete issue" });
    }
  });

  app.get("/api/projects", async (req, res) => {
    try {
      const projectsList = await storage.getProjects();
      res.json(projectsList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id as string);
      const project = await storage.getProject(id);
      if (!project) return res.status(404).json({ error: "Project not found" });
      res.json(project);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch project" });
    }
  });

  app.post("/api/projects", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const parsed = insertProjectSchema.parse({ ...req.body, createdById: userId });
      const project = await storage.createProject(parsed);
      res.status(201).json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create project" });
    }
  });

  app.patch("/api/projects/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id as string);
      const parsed = insertProjectSchema.partial().parse(req.body);
      const project = await storage.updateProject(id, parsed);
      if (!project) return res.status(404).json({ error: "Project not found" });
      res.json(project);
    } catch (error) {
      res.status(500).json({ error: "Failed to update project" });
    }
  });

  app.delete("/api/projects/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id as string);
      const deleted = await storage.deleteProject(id);
      if (!deleted) return res.status(404).json({ error: "Project not found" });
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete project" });
    }
  });

  app.get("/api/root-causes", async (req, res) => {
    try {
      const causes = await storage.getRootCauses();
      res.json(causes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch root causes" });
    }
  });

  app.post("/api/root-causes", isAuthenticated, async (req, res) => {
    try {
      const parsed = insertRootCauseSchema.parse(req.body);
      const cause = await storage.createRootCause(parsed);
      res.status(201).json(cause);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create root cause" });
    }
  });

  app.patch("/api/root-causes/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id as string);
      const parsed = insertRootCauseSchema.partial().parse(req.body);
      const cause = await storage.updateRootCause(id, parsed);
      if (!cause) return res.status(404).json({ error: "Root cause not found" });
      res.json(cause);
    } catch (error) {
      res.status(500).json({ error: "Failed to update root cause" });
    }
  });

  app.delete("/api/root-causes/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id as string);
      const deleted = await storage.deleteRootCause(id);
      if (!deleted) return res.status(404).json({ error: "Root cause not found" });
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete root cause" });
    }
  });

  app.post("/api/root-causes/:id/increment", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id as string);
      await storage.incrementRootCauseCount(id);
      const cause = await storage.getRootCause(id);
      res.json(cause);
    } catch (error) {
      res.status(500).json({ error: "Failed to increment count" });
    }
  });

  return httpServer;
}
