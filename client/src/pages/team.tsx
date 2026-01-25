import { useQuery } from "@tanstack/react-query";
import type { Task } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, CheckCircle, Clock, Target } from "lucide-react";

export default function Team() {
  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const teamMembers = tasks.reduce((acc, task) => {
    if (!acc[task.assignee]) {
      acc[task.assignee] = {
        name: task.assignee,
        total: 0,
        completed: 0,
        inProgress: 0,
        urgent: 0,
      };
    }
    acc[task.assignee].total++;
    if (task.status === "completed") {
      acc[task.assignee].completed++;
    }
    if (task.status === "in_progress") {
      acc[task.assignee].inProgress++;
    }
    if (task.priority === "urgent" && task.status !== "completed") {
      acc[task.assignee].urgent++;
    }
    return acc;
  }, {} as Record<string, { name: string; total: number; completed: number; inProgress: number; urgent: number }>);

  const sortedMembers = Object.values(teamMembers).sort((a, b) => b.total - a.total);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Team</h1>
        <p className="text-muted-foreground mt-1">
          View team workload and performance.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-stat-team-members">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="text-2xl font-bold" data-testid="text-team-count">{sortedMembers.length}</div>
                <div className="text-sm text-muted-foreground">Team Members</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-in-progress">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-blue-500/10">
                <Clock className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <div className="text-2xl font-bold" data-testid="text-in-progress-count">
                  {tasks.filter((t) => t.status === "in_progress").length}
                </div>
                <div className="text-sm text-muted-foreground">In Progress</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-completed">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-green-500/10">
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <div className="text-2xl font-bold" data-testid="text-completed-count">
                  {tasks.filter((t) => t.status === "completed").length}
                </div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-completion-rate">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-orange-500/10">
                <Target className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <div className="text-2xl font-bold" data-testid="text-completion-rate">
                  {tasks.length > 0
                    ? Math.round(
                        (tasks.filter((t) => t.status === "completed").length /
                          tasks.length) *
                          100
                      )
                    : 0}%
                </div>
                <div className="text-sm text-muted-foreground">Completion Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {sortedMembers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedMembers.map((member) => {
            const completionRate = member.total > 0 ? Math.round((member.completed / member.total) * 100) : 0;
            
            return (
              <Card key={member.name} className="hover-elevate" data-testid={`card-team-member-${member.name.replace(/\s+/g, "-").toLowerCase()}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {member.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-base" data-testid={`text-member-name-${member.name.replace(/\s+/g, "-").toLowerCase()}`}>{member.name}</CardTitle>
                      <div className="text-sm text-muted-foreground">
                        {member.total} tasks assigned
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Completion</span>
                      <span className="font-medium">{completionRate}%</span>
                    </div>
                    <Progress value={completionRate} className="h-2" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center p-2 rounded-md bg-muted/50">
                      <div className="font-semibold text-green-600 dark:text-green-400">
                        {member.completed}
                      </div>
                      <div className="text-xs text-muted-foreground">Done</div>
                    </div>
                    <div className="text-center p-2 rounded-md bg-muted/50">
                      <div className="font-semibold text-blue-600 dark:text-blue-400">
                        {member.inProgress}
                      </div>
                      <div className="text-xs text-muted-foreground">Active</div>
                    </div>
                    <div className="text-center p-2 rounded-md bg-muted/50">
                      <div className="font-semibold text-red-600 dark:text-red-400">
                        {member.urgent}
                      </div>
                      <div className="text-xs text-muted-foreground">Urgent</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Team Data Yet</h3>
            <p className="text-muted-foreground">
              Create tasks and assign them to team members to see the team overview.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
