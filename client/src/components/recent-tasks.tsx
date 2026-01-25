import type { Task } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock } from "lucide-react";

interface RecentTasksProps {
  tasks: Task[];
  limit?: number;
}

const statusColors: Record<Task["status"], string> = {
  new: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  in_progress: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  under_review: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  on_hold: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
  completed: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
};

const statusLabels: Record<Task["status"], string> = {
  new: "New",
  in_progress: "In Progress",
  under_review: "Under Review",
  on_hold: "On Hold",
  completed: "Completed",
};

const categoryLabels: Record<Task["category"], string> = {
  development: "development",
  design: "design",
  marketing: "marketing",
  research: "research",
  support: "support",
  other: "other",
};

export function RecentTasks({ tasks, limit = 5 }: RecentTasksProps) {
  const sortedTasks = [...tasks]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);

  return (
    <Card className="col-span-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Clock className="h-4 w-4" />
          Recent Tasks
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px]">
          {sortedTasks.length > 0 ? (
            <div className="space-y-3">
              {sortedTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-3 rounded-md bg-muted/30 hover-elevate"
                  data-testid={`recent-task-${task.id}`}
                >
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <span className="font-medium text-sm truncate">{task.title}</span>
                    <span className="text-xs text-muted-foreground">
                      {task.assignee} • {categoryLabels[task.category]}
                    </span>
                  </div>
                  <Badge className={statusColors[task.status]}>
                    {statusLabels[task.status]}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground text-center py-8">
              No tasks yet. Create your first task to get started.
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
