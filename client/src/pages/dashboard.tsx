import { useQuery } from "@tanstack/react-query";
import type { Issue, Project, Department, RootCause } from "@shared/schema";
import { PROJECT_PHASES } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Bug, Rocket, AlertTriangle, CheckCircle, Clock, Search } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { data: issues = [], isLoading: issuesLoading } = useQuery<Issue[]>({
    queryKey: ["/api/issues"],
  });

  const { data: projects = [], isLoading: projectsLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: departments = [] } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
  });

  const { data: rootCauses = [] } = useQuery<RootCause[]>({
    queryKey: ["/api/root-causes"],
  });

  const isLoading = issuesLoading || projectsLoading;

  const openIssues = issues.filter((i) => i.status === "open" || i.status === "in_progress").length;
  const resolvedIssues = issues.filter((i) => i.status === "resolved" || i.status === "closed").length;
  const activeProjects = projects.filter((p) => p.phase !== "completed").length;
  const unresolvedRootCauses = rootCauses.filter((rc) => !rc.isResolved).length;
  const urgentIssues = issues.filter((i) => i.priority === "urgent" && i.status !== "resolved" && i.status !== "closed");

  const recentIssues = issues.slice(0, 5);
  const recentProjects = projects.slice(0, 5);

  const issuesByDepartment = departments.map((dept) => ({
    department: dept.name,
    count: issues.filter((i) => i.departmentId === dept.id).length,
    color: dept.color || "#3B82F6",
  })).filter((d) => d.count > 0).sort((a, b) => b.count - a.count);

  const projectsByPhase = PROJECT_PHASES.map((phase) => ({
    phase: phase.name,
    count: projects.filter((p) => p.phase === phase.id).length,
  }));

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Dashboard</h1>
        <p className="text-muted-foreground mt-1">ORO24 Implementation & Maintenance Overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-stat-open-issues">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-yellow-500/10">
                <Bug className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{openIssues}</div>
                <div className="text-sm text-muted-foreground">Open Issues</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-active-projects">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-blue-500/10">
                <Rocket className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{activeProjects}</div>
                <div className="text-sm text-muted-foreground">Active Projects</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-root-causes">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-orange-500/10">
                <Search className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{unresolvedRootCauses}</div>
                <div className="text-sm text-muted-foreground">Active Root Causes</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-resolution-rate">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-green-500/10">
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {issues.length > 0 ? Math.round((resolvedIssues / issues.length) * 100) : 0}%
                </div>
                <div className="text-sm text-muted-foreground">Resolution Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {urgentIssues.length > 0 && (
        <Card className="border-red-500/50 bg-red-500/5">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-red-500">
              <AlertTriangle className="h-4 w-4" />
              Urgent Issues Requiring Attention
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {urgentIssues.map((issue) => {
              const dept = departments.find((d) => d.id === issue.departmentId);
              return (
                <div key={issue.id} className="flex items-center justify-between p-3 rounded-md bg-background">
                  <div>
                    <div className="font-medium">{issue.title}</div>
                    <div className="text-sm text-muted-foreground">
                      {dept?.name} {issue.reportedBy && `- Reported by ${issue.reportedBy}`}
                    </div>
                  </div>
                  <Badge variant="destructive">Urgent</Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base">Issues by Department</CardTitle>
            <Link href="/issues">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {issuesByDepartment.length > 0 ? (
              issuesByDepartment.map((item) => (
                <div key={item.department} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span>{item.department}</span>
                    <span className="font-medium">{item.count}</span>
                  </div>
                  <Progress 
                    value={(item.count / Math.max(...issuesByDepartment.map((d) => d.count))) * 100} 
                    className="h-2"
                  />
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No issues logged yet. Add departments and start tracking issues.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base">Projects by Phase</CardTitle>
            <Link href="/projects">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-around h-40 gap-2">
              {projectsByPhase.map((item) => {
                const maxCount = Math.max(...projectsByPhase.map((p) => p.count), 1);
                const height = (item.count / maxCount) * 100;
                return (
                  <div key={item.phase} className="flex flex-col items-center gap-2 flex-1">
                    <span className="text-sm font-medium">{item.count}</span>
                    <div
                      className="w-full max-w-[40px] bg-primary rounded-t-md transition-all duration-500"
                      style={{ height: `${Math.max(height, 5)}%` }}
                    />
                    <span className="text-[10px] text-muted-foreground text-center leading-tight max-w-[60px]">
                      {item.phase.split(" ")[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Bug className="h-4 w-4" />
              Recent Issues
            </CardTitle>
            <Link href="/issues">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentIssues.length > 0 ? (
              <div className="space-y-3">
                {recentIssues.map((issue) => {
                  const dept = departments.find((d) => d.id === issue.departmentId);
                  return (
                    <div key={issue.id} className="flex items-center justify-between p-2 rounded-md bg-muted/30">
                      <div className="flex items-center gap-3">
                        <span className={`w-2 h-2 rounded-full ${
                          issue.priority === "urgent" ? "bg-red-400" :
                          issue.priority === "high" ? "bg-orange-400" :
                          issue.priority === "medium" ? "bg-blue-400" : "bg-slate-400"
                        }`} />
                        <div>
                          <div className="text-sm font-medium line-clamp-1">{issue.title}</div>
                          <div className="text-xs text-muted-foreground">{dept?.name}</div>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs">{issue.status.replace("_", " ")}</Badge>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No issues yet
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Rocket className="h-4 w-4" />
              Recent Projects
            </CardTitle>
            <Link href="/projects">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentProjects.length > 0 ? (
              <div className="space-y-3">
                {recentProjects.map((project) => {
                  const dept = departments.find((d) => d.id === project.departmentId);
                  const phaseName = PROJECT_PHASES.find((p) => p.id === project.phase)?.name || project.phase;
                  return (
                    <div key={project.id} className="flex items-center justify-between p-2 rounded-md bg-muted/30">
                      <div className="flex items-center gap-3">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="text-sm font-medium line-clamp-1">{project.title}</div>
                          <div className="text-xs text-muted-foreground">{dept?.name}</div>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-xs">{phaseName}</Badge>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No projects yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
