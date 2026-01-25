# TaskFlow - Task Management System

## Overview
TaskFlow is a comprehensive task management system built with React and Express. It allows teams to organize, track, and manage tasks efficiently with features like dashboards, calendars, team views, and reports.

## Project Architecture

### Frontend (client/)
- **React** with TypeScript
- **TanStack Query** for data fetching and caching
- **Wouter** for client-side routing
- **Shadcn UI** components with Tailwind CSS
- **date-fns** for date manipulation

### Backend (server/)
- **Express.js** REST API
- **In-memory storage** for tasks (no database required for MVP)
- **Zod** for request validation

### Shared (shared/)
- **TypeScript types** and **Zod schemas** shared between frontend and backend

## Key Features
1. **Dashboard** - Overview with stats, priority tasks, resolution progress, team performance
2. **Tasks** - Full CRUD operations with filtering, search, and grid/list views
3. **Calendar** - View tasks by due date with monthly navigation
4. **Team** - Team member workload and performance metrics
5. **Reports** - Analytics charts for status, priority, category breakdown
6. **Settings** - Application preferences and configuration

## Routes
- `/` - Dashboard
- `/tasks` - Task list with CRUD
- `/calendar` - Calendar view
- `/team` - Team workload
- `/reports` - Analytics
- `/settings` - Settings

## API Endpoints
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create a task
- `PATCH /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

## Running the Project
The project runs with `npm run dev` which starts both the Express backend and Vite frontend on port 5000.

## Recent Changes
- January 25, 2026: Initial MVP implementation with full task management functionality
