import type { Task } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";
import { startOfWeek, isWithinInterval, endOfWeek, parseISO } from "date-fns";

interface TeamPerformanceProps {
  tasks: Task[];
}

export function TeamPerformance({ tasks }: TeamPerformanceProps) {
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

  const tasksThisWeek = tasks.filter((t) => {
    const created = parseISO(t.createdAt);
    return isWithinInterval(created, { start: weekStart, end: weekEnd });
  });

  const resolvedThisWeek = tasksThisWeek.filter((t) => t.status === "completed").length;
  const totalThisWeek = tasksThisWeek.length;
  const efficiency = totalThisWeek > 0 ? Math.round((resolvedThisWeek / totalThisWeek) * 100) : 0;

  const completedTasks = tasks.filter((t) => t.status === "completed" && t.completedAt);
  const avgResolutionDays = completedTasks.length > 0
    ? Math.round(
        completedTasks.reduce((acc, t) => {
          const created = parseISO(t.createdAt);
          const completed = t.completedAt ? parseISO(t.completedAt) : new Date();
          return acc + Math.ceil((completed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
        }, 0) / completedTasks.length
      )
    : 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Users className="h-4 w-4" />
          Team Performance
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-md bg-muted/50">
            <div className="text-lg font-semibold" data-testid="text-tasks-this-week">{totalThisWeek}</div>
            <div className="text-xs text-muted-foreground">Tasks this week</div>
          </div>
          <div className="p-3 rounded-md bg-muted/50">
            <div className="text-lg font-semibold" data-testid="text-resolved-this-week">{resolvedThisWeek}</div>
            <div className="text-xs text-muted-foreground">Resolved this week</div>
          </div>
          <div className="p-3 rounded-md bg-muted/50">
            <div className="text-lg font-semibold">{efficiency}%</div>
            <div className="text-xs text-muted-foreground">Team efficiency</div>
          </div>
          <div className="p-3 rounded-md bg-muted/50">
            <div className="text-lg font-semibold">{avgResolutionDays} days</div>
            <div className="text-xs text-muted-foreground">Avg resolution time</div>
          </div>
        </div>
        <div className="pt-2 text-sm text-muted-foreground text-center">
          {efficiency >= 80
            ? "Excellent work! Team is performing great."
            : efficiency >= 50
            ? "Good progress. Keep up the momentum!"
            : "Let's focus on improving task resolution efficiency."}
        </div>
      </CardContent>
    </Card>
  );
}
