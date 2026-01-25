import type { Task } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface ResolutionProgressProps {
  tasks: Task[];
}

export function ResolutionProgress({ tasks }: ResolutionProgressProps) {
  const completed = tasks.filter((t) => t.status === "completed").length;
  const active = tasks.filter((t) => t.status !== "completed").length;
  const total = tasks.length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Resolution Progress</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Overall Resolution Rate</span>
            <span className="font-medium" data-testid="text-resolution-rate">{percentage}%</span>
          </div>
          <Progress value={percentage} className="h-2" />
        </div>
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="text-center p-3 rounded-md bg-green-50 dark:bg-green-950/30">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-completed-count">
              {completed}
            </div>
            <div className="text-xs text-muted-foreground">Completed</div>
          </div>
          <div className="text-center p-3 rounded-md bg-blue-50 dark:bg-blue-950/30">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="text-active-count">
              {active}
            </div>
            <div className="text-xs text-muted-foreground">Active</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
