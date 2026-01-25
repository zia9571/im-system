# ORO24 I&M System - Implementation & Maintenance

## Overview
ORO24 I&M System is a comprehensive Implementation & Maintenance tracking system for ORO24 Developments. It provides two main modules:
1. **Old Implementation** - Track system issues from departments with root cause analysis to identify and eliminate recurring problems
2. **New Implementation** - Manage new projects following the Technology Go-Live workflow with Kanban board visualization

## Project Architecture

### Frontend (client/)
- **React** with TypeScript
- **TanStack Query** for data fetching and caching
- **Wouter** for client-side routing
- **Shadcn UI** components with Tailwind CSS
- **date-fns** for date manipulation
- **Replit Auth** for user authentication

### Backend (server/)
- **Express.js** REST API
- **PostgreSQL** database with Drizzle ORM
- **Zod** for request validation
- **Session-based authentication** with Replit Auth

### Shared (shared/)
- **TypeScript types** and **Zod schemas** shared between frontend and backend
- Schema definitions for: departments, teamMembers, issues, rootCauses, projects

## Key Features
1. **Dashboard** - Overview with stats, urgent issues, department breakdown, project phases
2. **Issues (Old Implementation)** - Track system issues with priority, status, department, root cause linking
3. **Root Causes** - Identify recurring issues with occurrence tracking and preventive measures
4. **Projects (New Implementation)** - Kanban board with 7 phases: System Gathering → Development → Testing & Security → Deployment → Requirements Review → Stakeholder Notification → Completed
5. **Reports** - Analytics charts with CSV export for issues and projects
6. **Settings** - Department and team member management

## Routes
- `/` - Landing page (unauthenticated) or Dashboard (authenticated)
- `/issues` - Issues list with filtering, CRUD operations, and export
- `/projects` - Project Kanban board and list view
- `/root-causes` - Root cause analysis tracking
- `/reports` - Analytics and reports with export
- `/settings` - Department and team member configuration

## API Endpoints

### Issues
- `GET /api/issues` - Get all issues
- `POST /api/issues` - Create an issue (authenticated)
- `PATCH /api/issues/:id` - Update an issue (authenticated)
- `DELETE /api/issues/:id` - Delete an issue (authenticated)

### Projects
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create a project (authenticated)
- `PATCH /api/projects/:id` - Update a project (authenticated)
- `DELETE /api/projects/:id` - Delete a project (authenticated)

### Root Causes
- `GET /api/root-causes` - Get all root causes
- `POST /api/root-causes` - Create a root cause (authenticated)
- `PATCH /api/root-causes/:id` - Update a root cause (authenticated)
- `DELETE /api/root-causes/:id` - Delete a root cause (authenticated)

### Departments & Team Members
- `GET /api/departments` - Get all departments
- `POST /api/departments` - Create a department (authenticated)
- `PATCH /api/departments/:id` - Update a department (authenticated)
- `DELETE /api/departments/:id` - Delete a department (authenticated)
- `GET /api/team-members` - Get all team members
- `POST /api/team-members` - Create a team member (authenticated)
- `PATCH /api/team-members/:id` - Update a team member (authenticated)
- `DELETE /api/team-members/:id` - Delete a team member (authenticated)

### Authentication
- `GET /api/auth/user` - Get current authenticated user
- `GET /api/login` - Initiate login flow
- `GET /api/logout` - Logout user

## Database Schema

### departments
- id, name, description, color, isActive, createdAt

### teamMembers
- id, name, email, role, departmentId, isActive, createdAt

### issues
- id, title, description, departmentId, reportedBy, assigneeId, priority, status, category, rootCauseId, resolution, estimatedHours, createdById, createdAt, resolvedAt

### rootCauses
- id, name, description, category, occurrenceCount, preventiveMeasure, isResolved, createdAt

### projects
- id, title, description, departmentId, requestedBy, assigneeId, priority, phase, requirements, estimatedHours, createdById, createdAt, completedAt

## Project Phases (Go-Live Workflow)
1. System Gathering
2. Development
3. Testing & Security
4. Deployment
5. Requirements Review
6. Stakeholder Notification
7. Completed

## Running the Project
The project runs with `npm run dev` which starts both the Express backend and Vite frontend on port 5000.

## Recent Changes
- January 25, 2026: Complete rebuild as ORO24 I&M System with:
  - Two-module structure (Old Implementation + New Implementation)
  - PostgreSQL database with Drizzle ORM
  - Replit Auth integration
  - Issues tracking with root cause analysis
  - Project Kanban board with 7-phase Go-Live workflow
  - Department and team member management
  - Reports with CSV export
  - Dark/light theme support
