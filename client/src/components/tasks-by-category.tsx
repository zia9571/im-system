import type { Task, TaskCategory } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface TasksByCategoryProps {
  tasks: Task[];
}

const categoryLabels: Record<TaskCategory, string> = {
  development: "Development",
  design: "Design",
  marketing: "Marketing",
  research: "Research",
  support: "Support",
  other: "Other",
};

const categoryColors: Record<TaskCategory, string> = {
  development: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  design: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  marketing: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  research: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
  support: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300",
  other: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

export function TasksByCategory({ tasks }: TasksByCategoryProps) {
  const categoryCounts = tasks.reduce((acc, task) => {
    acc[task.category] = (acc[task.category] || 0) + 1;
    return acc;
  }, {} as Record<TaskCategory, number>);

  const sortedCategories = Object.entries(categoryCounts)
    .sort(([, a], [, b]) => b - a) as [TaskCategory, number][];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Tasks by Category</CardTitle>
      </CardHeader>
      <CardContent>
        {sortedCategories.length > 0 ? (
          <div className="space-y-2">
            {sortedCategories.map(([category, count]) => (
              <div
                key={category}
                className="flex items-center justify-between p-2 rounded-md hover-elevate"
              >
                <Badge className={categoryColors[category]}>
                  {categoryLabels[category]}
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
