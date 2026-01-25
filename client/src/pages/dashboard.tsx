import { useQuery } from "@tanstack/react-query";
import type { Task } from "@shared/schema";
import { StatsCard } from "@/components/stats-card";
import { PriorityTasks } from "@/components/priority-tasks";
import { ResolutionProgress } from "@/components/resolution-progress";
import { TeamPerformance } from "@/components/team-performance";
import { TasksByCategory } from "@/components/tasks-by-category";
import { TasksByStatus } from "@/components/tasks-by-status";
import { RecentTasks } from "@/components/recent-tasks";
import { Skeleton } from "@/components/ui/skeleton";
import { ListTodo, CheckCircle, Clock, CalendarDays } from "lucide-react";
import { parseISO, differenceInDays } from "date-fns";

export default function Dashboard() {
  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const totalTasks = tasks.length;
  const activeTasks = tasks.filter((t) => t.status !== "completed").length;
  const completedTasks = tasks.filter((t) => t.status === "completed").length;

  const avgResolutionDays = completedTasks > 0
    ? Math.round(
        tasks
          .filter((t) => t.status === "completed" && t.completedAt)
          .reduce((acc, t) => {
            const created = parseISO(t.createdAt);
            const completed = t.completedAt ? parseISO(t.completedAt) : new Date();
            return acc + differenceInDays(completed, created);
          }, 0) / completedTasks
      )
    : 0;

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Task Management Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Overview of task status, team performance, and key metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Tasks"
          value={totalTasks}
          change="+12%"
          changeType="positive"
          description="vs last month"
          icon={ListTodo}
        />
        <StatsCard
          title="Active Tasks"
          value={activeTasks}
          change="-5%"
          changeType="negative"
          description="vs last month"
          icon={Clock}
        />
        <StatsCard
          title="Completed Tasks"
          value={completedTasks}
          change="+18%"
          changeType="positive"
          description="vs last month"
          icon={CheckCircle}
        />
        <StatsCard
          title="Avg Resolution"
          value={`${avgResolutionDays} days`}
          change="-8%"
          changeType="positive"
          description="vs last month"
          icon={CalendarDays}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <PriorityTasks tasks={tasks} />
        <ResolutionProgress tasks={tasks} />
        <TeamPerformance tasks={tasks} />
        <TasksByCategory tasks={tasks} />
        <TasksByStatus tasks={tasks} />
        <RecentTasks tasks={tasks} />
      </div>
    </div>
  );
}
