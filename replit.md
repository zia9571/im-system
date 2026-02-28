# I&M System - Implementation & Maintenance

## Overview
I&M System is a comprehensive Implementation & Maintenance tracking system. It provides two main modules:
1. **Old Implementation** - Track system issues from departments with root cause analysis to identify and eliminate recurring problems
2. **New Implementation** - Manage new projects following the Technology Go-Live workflow with Kanban board visualization featuring Trello-style drag-and-drop

## Project Architecture

### Frontend (client/)
- **React** with TypeScript
- **TanStack Query** for data fetching and caching
- **Wouter** for client-side routing
- **Shadcn UI** components with Tailwind CSS
- **date-fns** for date manipulation
- **Username/password authentication** with session-based auth
- **@dnd-kit** for drag-and-drop functionality
- **xlsx** for Excel export

### Backend (server/)
- **Express.js** REST API
- **PostgreSQL** database with Drizzle ORM (compatible with Supabase)
- **Zod** for request validation
- **Session-based authentication** with bcryptjs password hashing
- **connect-pg-simple** for session storage in PostgreSQL

### Shared (shared/)
- **TypeScript types** and **Zod schemas** shared between frontend and backend
- Schema definitions for: users, sessions, departments, teamMembers, issues, rootCauses, projects

## Deployment
- **Vercel** for hosting (frontend static files + API serverless functions)
- **Supabase** for PostgreSQL database (free tier: 500MB)
- See `DEPLOYMENT.md` for full deployment tutorial
- `vercel.json` and `api/index.ts` handle Vercel serverless function setup

## Key Features
1. **Dashboard** - Overview with stats, urgent issues, department breakdown, project phases
2. **Issues (Old Implementation)** - Track system issues with priority, status, department; List view and Kanban board with drag-and-drop
3. **Root Cause Analysis** - Automatic analytics dashboard that analyzes issues to identify patterns by category, department, reporter, and recurring keywords
4. **Projects (New Implementation)** - Kanban board with drag-and-drop (Trello-style) and 7 phases
5. **Reports** - Analytics charts with Excel/CSV export for issues and projects
6. **Settings** - Department, team member management, and theme customization
7. **Theme System** - Light/dark mode with 6 accent color themes (Blue, Green, Purple, Orange, Rose, Teal)
8. **Export** - Excel (.xlsx) and CSV (.csv) export available on Issues, Projects, and Reports pages
9. **Authentication** - Username/password login with bcrypt hashing, sessions stored in PostgreSQL

## Routes
- `/` - Landing page (unauthenticated) or Dashboard (authenticated)
- `/auth` - Login/Register page
- `/issues` - Issues list and Kanban board with drag-and-drop, filtering, CRUD operations, and export
- `/projects` - Project Kanban board and list view with drag-and-drop
- `/root-causes` - Automatic root cause analysis dashboard (analyzes issues to identify patterns)
- `/reports` - Analytics and reports with export
- `/settings` - Department, team member, and appearance configuration

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user (username, password, firstName, lastName)
- `POST /api/auth/login` - Login with username/password
- `POST /api/auth/logout` - Logout (destroy session)
- `GET /api/auth/user` - Get current authenticated user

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

## Database Schema

### users
- id (UUID), username, password (bcrypt hash), firstName, lastName, createdAt, updatedAt

### sessions
- sid, sess (jsonb), expire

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

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string (Supabase or any PostgreSQL)
- `SESSION_SECRET` - Secret for session encryption
- `NODE_ENV` - `development` or `production`

## Running the Project
The project runs with `npm run dev` which starts both the Express backend and Vite frontend on port 5000.

## Recent Changes
- February 28, 2026: Deployment Migration:
  - Replaced Replit Auth with username/password authentication (bcryptjs)
  - Added login/register page with form UI
  - Added Vercel deployment config (vercel.json, api/index.ts)
  - Created DEPLOYMENT.md tutorial for Vercel + Supabase setup
  - Removed all Replit-specific dependencies from auth flow
  - Sessions stored in PostgreSQL via connect-pg-simple
- January 25, 2026: UI Updates:
  - Changed font to Yurei (CDNFonts)
  - Simplified landing page with custom mascot illustration
  - Removed I&M System logo from landing page nav and sidebar header
  - Fixed issue/project creation forms using controlled Select components
- January 25, 2026: Added features:
  - Excel export functionality alongside CSV using xlsx library
  - Trello-style drag-and-drop for Kanban board using @dnd-kit
  - Color theme system with 6 accent colors
  - Removed company branding (now generic I&M System)
  - Theme customization in Settings page
