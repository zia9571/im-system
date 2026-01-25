import type { Task, TaskStatus } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface TasksByStatusProps {
  tasks: Task[];
}

const statusLabels: Record<TaskStatus, string> = {
  new: "New",
  in_progress: "In Progress",
  under_review: "Under Review",
  on_hold: "On Hold",
  completed: "Completed",
};

const statusColors: Record<TaskStatus, string> = {
  new: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  in_progress: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  under_review: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  on_hold: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
  completed: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
};

export function TasksByStatus({ tasks }: TasksByStatusProps) {
  const statusCounts = tasks.reduce((acc, task) => {
    acc[task.status] = (acc[task.status] || 0) + 1;
    return acc;
  }, {} as Record<TaskStatus, number>);

  const statusOrder: TaskStatus[] = ["in_progress", "new", "under_review", "on_hold", "completed"];
  const sortedStatuses = statusOrder
    .filter((status) => statusCounts[status])
    .map((status) => [status, statusCounts[status]] as [TaskStatus, number]);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Tasks by Status</CardTitle>
      </CardHeader>
      <CardContent>
        {sortedStatuses.length > 0 ? (
          <div className="space-y-2">
            {sortedStatuses.map(([status, count]) => (
              <div
                key={status}
                className="flex items-center justify-between p-2 rounded-md hover-elevate"
              >
                <Badge className={statusColors[status]}>
                  {statusLabels[status]}
                </Badge>
                <span className="text-sm font-medium">{count}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm text-muted-foreground text-center py-4">
            No tasks yet.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
