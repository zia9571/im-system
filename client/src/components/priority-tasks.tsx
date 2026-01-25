import type { Task } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Clock } from "lucide-react";

interface PriorityTasksProps {
  tasks: Task[];
}

export function PriorityTasks({ tasks }: PriorityTasksProps) {
  const urgentTasks = tasks.filter((t) => t.priority === "urgent" && t.status !== "completed");
  const highTasks = tasks.filter((t) => t.priority === "high" && t.status !== "completed");

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-orange-500" />
          Priority Tasks Requiring Attention
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {urgentTasks.length > 0 && (
          <div className="flex items-center justify-between p-3 rounded-md bg-red-50 dark:bg-red-950/30">
            <div className="flex items-center gap-2">
              <Badge className="bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300">
                {urgentTasks.length}
              </Badge>
              <span className="text-sm font-medium">Urgent tasks</span>
            </div>
            <Clock className="h-4 w-4 text-red-500" />
          </div>
        )}
        {highTasks.length > 0 && (
          <div className="flex items-center justify-between p-3 rounded-md bg-orange-50 dark:bg-orange-950/30">
            <div className="flex items-center gap-2">
              <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300">
                {highTasks.length}
              </Badge>
              <span className="text-sm font-medium">High priority tasks</span>
            </div>
            <Clock className="h-4 w-4 text-orange-500" />
          </div>
        )}
        {urgentTasks.length === 0 && highTasks.length === 0 && (
          <div className="text-sm text-muted-foreground text-center py-4">
            No urgent or high priority tasks at the moment.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
