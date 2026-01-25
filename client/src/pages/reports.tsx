import { useQuery } from "@tanstack/react-query";
import type { Task } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, PieChart, TrendingUp, FileText } from "lucide-react";
import { parseISO, format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from "date-fns";

export default function Reports() {
  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const statusCounts = {
    new: tasks.filter((t) => t.status === "new").length,
    in_progress: tasks.filter((t) => t.status === "in_progress").length,
    under_review: tasks.filter((t) => t.status === "under_review").length,
    on_hold: tasks.filter((t) => t.status === "on_hold").length,
    completed: tasks.filter((t) => t.status === "completed").length,
  };

  const priorityCounts = {
    low: tasks.filter((t) => t.priority === "low").length,
    medium: tasks.filter((t) => t.priority === "medium").length,
    high: tasks.filter((t) => t.priority === "high").length,
    urgent: tasks.filter((t) => t.priority === "urgent").length,
  };

  const categoryCounts = tasks.reduce((acc, task) => {
    acc[task.category] = (acc[task.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const tasksByDay = daysInMonth.map((day) => ({
    date: format(day, "MMM d"),
    created: tasks.filter((t) => isSameDay(parseISO(t.createdAt), day)).length,
    completed: tasks.filter((t) => t.completedAt && isSameDay(parseISO(t.completedAt), day)).length,
  }));

  const maxTasks = Math.max(...tasksByDay.flatMap((d) => [d.created, d.completed]), 1);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Reports</h1>
        <p className="text-muted-foreground mt-1">
          Analyze your task data and team performance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card data-testid="card-tasks-by-status">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <PieChart className="h-4 w-4" />
              Tasks by Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(statusCounts).map(([status, count]) => {
                const total = tasks.length || 1;
                const percentage = Math.round((count / total) * 100);
                const colors: Record<string, string> = {
                  new: "bg-slate-500",
                  in_progress: "bg-blue-500",
                  under_review: "bg-purple-500",
                  on_hold: "bg-yellow-500",
                  completed: "bg-green-500",
                };
                const labels: Record<string, string> = {
                  new: "New",
                  in_progress: "In Progress",
                  under_review: "Under Review",
                  on_hold: "On Hold",
                  completed: "Completed",
                };
                return (
                  <div key={status} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>{labels[status]}</span>
                      <span className="font-medium">
                        {count} ({percentage}%)
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full ${colors[status]} transition-all duration-500`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-tasks-by-priority">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Tasks by Priority
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-around h-48 gap-4">
              {Object.entries(priorityCounts).map(([priority, count]) => {
                const maxCount = Math.max(...Object.values(priorityCounts), 1);
                const height = (count / maxCount) * 100;
                const colors: Record<string, string> = {
                  low: "bg-slate-400",
                  medium: "bg-blue-400",
                  high: "bg-orange-400",
                  urgent: "bg-red-400",
                };
                const labels: Record<string, string> = {
                  low: "Low",
                  medium: "Medium",
                  high: "High",
                  urgent: "Urgent",
                };
                return (
                  <div key={priority} className="flex flex-col items-center gap-2 flex-1">
                    <span className="text-sm font-medium">{count}</span>
                    <div
                      className={`w-full max-w-[60px] ${colors[priority]} rounded-t-md transition-all duration-500`}
                      style={{ height: `${Math.max(height, 5)}%` }}
                    />
                    <span className="text-xs text-muted-foreground">{labels[priority]}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-tasks-by-category">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Tasks by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            {Object.keys(categoryCounts).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(categoryCounts)
                  .sort(([, a], [, b]) => b - a)
                  .map(([category, count]) => {
                    const total = tasks.length || 1;
                    const percentage = Math.round((count / total) * 100);
                    const colors: Record<string, string> = {
                      development: "bg-blue-500",
                      design: "bg-purple-500",
                      marketing: "bg-green-500",
                      research: "bg-orange-500",
                      support: "bg-cyan-500",
                      other: "bg-slate-500",
                    };
                    const labels: Record<string, string> = {
                      development: "Development",
                      design: "Design",
                      marketing: "Marketing",
                      research: "Research",
                      support: "Support",
                      other: "Other",
                    };
                    return (
                      <div key={category} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span>{labels[category] || category}</span>
                          <span className="font-medium">
                            {count} ({percentage}%)
                          </span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full ${colors[category] || "bg-slate-500"} transition-all duration-500`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No task data available.
              </div>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-task-activity">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Task Activity This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-1 h-32 overflow-x-auto pb-2">
              {tasksByDay.slice(-14).map((day, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1 min-w-[20px]">
                  <div
                    className="w-3 bg-green-400 rounded-t"
                    style={{ height: `${(day.completed / maxTasks) * 100}%`, minHeight: day.completed > 0 ? '4px' : '0' }}
                    title={`${day.completed} completed`}
                  />
                  <div
                    className="w-3 bg-blue-400 rounded-t"
                    style={{ height: `${(day.created / maxTasks) * 100}%`, minHeight: day.created > 0 ? '4px' : '0' }}
                    title={`${day.created} created`}
                  />
                  <span className="text-[9px] text-muted-foreground transform -rotate-45 origin-top-left whitespace-nowrap">
                    {day.date.split(" ")[1]}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-6 mt-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-400 rounded" />
                <span className="text-muted-foreground">Created</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-400 rounded" />
                <span className="text-muted-foreground">Completed</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-summary-statistics">
        <CardHeader>
          <CardTitle className="text-base">Summary Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 rounded-lg bg-muted/30" data-testid="stat-total-tasks">
              <div className="text-3xl font-bold text-primary">{tasks.length}</div>
              <div className="text-sm text-muted-foreground mt-1">Total Tasks</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30" data-testid="stat-completion-rate">
              <div className="text-3xl font-bold text-green-500">
                {tasks.length > 0
                  ? Math.round((statusCounts.completed / tasks.length) * 100)
                  : 0}%
              </div>
              <div className="text-sm text-muted-foreground mt-1">Completion Rate</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30" data-testid="stat-high-priority">
              <div className="text-3xl font-bold text-orange-500">
                {priorityCounts.urgent + priorityCounts.high}
              </div>
              <div className="text-sm text-muted-foreground mt-1">High Priority</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30" data-testid="stat-total-estimated">
              <div className="text-3xl font-bold text-blue-500">
                {tasks.reduce((sum, t) => sum + t.estimatedHours, 0)}h
              </div>
              <div className="text-sm text-muted-foreground mt-1">Total Estimated</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
