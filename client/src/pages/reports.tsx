import { useQuery } from "@tanstack/react-query";
import type { Issue, Project, Department, RootCause } from "@shared/schema";
import { PROJECT_PHASES } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, PieChart, Download, FileSpreadsheet } from "lucide-react";
import { format as formatDate, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { exportData, type ExportFormat } from "@/lib/export";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export default function Reports() {
  const { toast } = useToast();
  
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

  const issueStatusCounts = {
    open: issues.filter((i) => i.status === "open").length,
    in_progress: issues.filter((i) => i.status === "in_progress").length,
    resolved: issues.filter((i) => i.status === "resolved").length,
    closed: issues.filter((i) => i.status === "closed").length,
  };

  const issuePriorityCounts = {
    low: issues.filter((i) => i.priority === "low").length,
    medium: issues.filter((i) => i.priority === "medium").length,
    high: issues.filter((i) => i.priority === "high").length,
    urgent: issues.filter((i) => i.priority === "urgent").length,
  };

  const projectsByPhase = PROJECT_PHASES.map((phase) => ({
    phase: phase.name,
    id: phase.id,
    count: projects.filter((p) => p.phase === phase.id).length,
  }));

  const issuesByDepartment = departments.map((dept) => ({
    department: dept.name,
    count: issues.filter((i) => i.departmentId === dept.id).length,
    color: dept.color || "#3B82F6",
  })).filter((d) => d.count > 0).sort((a, b) => b.count - a.count);

  const rootCauseAnalysis = rootCauses.map((rc) => ({
    name: rc.name,
    occurrences: rc.occurrenceCount || 1,
    linkedIssues: issues.filter((i) => i.rootCauseId === rc.id).length,
    isResolved: rc.isResolved,
  })).sort((a, b) => b.occurrences - a.occurrences).slice(0, 10);

  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const issuesByDay = daysInMonth.map((day) => ({
    date: formatDate(day, "MMM d"),
    created: issues.filter((i) => i.createdAt && isSameDay(new Date(i.createdAt), day)).length,
    resolved: issues.filter((i) => i.resolvedAt && isSameDay(new Date(i.resolvedAt), day)).length,
  }));

  const maxIssues = Math.max(...issuesByDay.flatMap((d) => [d.created, d.resolved]), 1);

  const handleExportIssues = (exportFormat: ExportFormat) => {
    const headers = ["ID", "Title", "Department", "Status", "Priority", "Reported By", "Category", "Created At"];
    const rows = issues.map((issue) => [
      issue.id,
      issue.title,
      departments.find((d) => d.id === issue.departmentId)?.name || "",
      issue.status,
      issue.priority,
      issue.reportedBy || "",
      issue.category || "",
      issue.createdAt ? formatDate(new Date(issue.createdAt), "yyyy-MM-dd") : "",
    ]);
    
    exportData({ filename: "issues-report", headers, rows, format: exportFormat });
    toast({ title: `Issues report exported to ${exportFormat.toUpperCase()}` });
  };

  const handleExportProjects = (exportFormat: ExportFormat) => {
    const headers = ["ID", "Title", "Department", "Phase", "Priority", "Requested By", "Created At"];
    const rows = projects.map((project) => [
      project.id,
      project.title,
      departments.find((d) => d.id === project.departmentId)?.name || "",
      PROJECT_PHASES.find((p) => p.id === project.phase)?.name || project.phase,
      project.priority,
      project.requestedBy || "",
      project.createdAt ? formatDate(new Date(project.createdAt), "yyyy-MM-dd") : "",
    ]);
    
    exportData({ filename: "projects-report", headers, rows, format: exportFormat });
    toast({ title: `Projects report exported to ${exportFormat.toUpperCase()}` });
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-64" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <BarChart3 className="h-6 w-6" /> Reports & Analytics
          </h1>
          <p className="text-muted-foreground mt-1">Comprehensive analytics for issues and implementations.</p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" data-testid="button-export-issues-report">
                <FileSpreadsheet className="h-4 w-4 mr-2" /> Export Issues
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExportIssues("xlsx")}>
                <FileSpreadsheet className="h-4 w-4 mr-2" /> Excel (.xlsx)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExportIssues("csv")}>
                <Download className="h-4 w-4 mr-2" /> CSV (.csv)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" data-testid="button-export-projects-report">
                <Download className="h-4 w-4 mr-2" /> Export Projects
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExportProjects("xlsx")}>
                <FileSpreadsheet className="h-4 w-4 mr-2" /> Excel (.xlsx)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExportProjects("csv")}>
                <Download className="h-4 w-4 mr-2" /> CSV (.csv)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <PieChart className="h-4 w-4" />
              Issues by Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-around h-48">
              {Object.entries(issueStatusCounts).map(([status, count]) => {
                const total = issues.length || 1;
                const percentage = Math.round((count / total) * 100);
                const colors: Record<string, string> = {
                  open: "bg-yellow-500",
                  in_progress: "bg-blue-500",
                  resolved: "bg-green-500",
                  closed: "bg-slate-500",
                };
                return (
                  <div key={status} className="flex flex-col items-center gap-2">
                    <div className="relative w-16 h-16">
                      <svg className="w-16 h-16 transform -rotate-90">
                        <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="4" className="text-muted" />
                        <circle
                          cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="4"
                          strokeDasharray={`${percentage * 1.76} 176`}
                          className={colors[status]?.replace("bg-", "text-") || "text-primary"}
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">{count}</span>
                    </div>
                    <span className="text-xs text-muted-foreground capitalize">{status.replace("_", " ")}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Issues by Priority
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(issuePriorityCounts).map(([priority, count]) => {
                const maxCount = Math.max(...Object.values(issuePriorityCounts), 1);
                const colors: Record<string, string> = {
                  low: "bg-slate-400",
                  medium: "bg-blue-500",
                  high: "bg-orange-500",
                  urgent: "bg-red-500",
                };
                return (
                  <div key={priority} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="capitalize">{priority}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                    <div className="h-3 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${colors[priority]}`}
                        style={{ width: `${(count / maxCount) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Projects by Phase</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-around h-48 gap-1">
              {projectsByPhase.map((item) => {
                const maxCount = Math.max(...projectsByPhase.map((p) => p.count), 1);
                const height = (item.count / maxCount) * 100;
                return (
                  <div key={item.id} className="flex flex-col items-center gap-2 flex-1">
                    <span className="text-xs font-medium">{item.count}</span>
                    <div
                      className="w-full max-w-[30px] bg-primary rounded-t-md transition-all duration-500"
                      style={{ height: `${Math.max(height, 8)}%` }}
                    />
                    <span className="text-[9px] text-muted-foreground text-center leading-tight max-w-[50px] line-clamp-2">
                      {item.phase}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Issues by Department</CardTitle>
          </CardHeader>
          <CardContent>
            {issuesByDepartment.length > 0 ? (
              <div className="space-y-3">
                {issuesByDepartment.slice(0, 6).map((item) => {
                  const maxCount = Math.max(...issuesByDepartment.map((d) => d.count), 1);
                  return (
                    <div key={item.department} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span>{item.department}</span>
                        <span className="font-medium">{item.count}</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${(item.count / maxCount) * 100}%`, backgroundColor: item.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                No department data available
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Issues Created vs Resolved (This Month)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48 flex items-end gap-0.5 overflow-x-auto pb-2">
              {issuesByDay.map((day, index) => (
                <div key={index} className="flex flex-col items-center gap-1 min-w-[20px] flex-1">
                  <div className="flex gap-0.5 h-32 items-end">
                    <div
                      className="w-2 bg-blue-500 rounded-t transition-all duration-300"
                      style={{ height: `${(day.created / maxIssues) * 100}%`, minHeight: day.created ? "4px" : "0" }}
                      title={`Created: ${day.created}`}
                    />
                    <div
                      className="w-2 bg-green-500 rounded-t transition-all duration-300"
                      style={{ height: `${(day.resolved / maxIssues) * 100}%`, minHeight: day.resolved ? "4px" : "0" }}
                      title={`Resolved: ${day.resolved}`}
                    />
                  </div>
                  {(index % 5 === 0 || index === issuesByDay.length - 1) && (
                    <span className="text-[8px] text-muted-foreground">{day.date.split(" ")[1]}</span>
                  )}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-blue-500" />
                <span className="text-xs text-muted-foreground">Created</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-green-500" />
                <span className="text-xs text-muted-foreground">Resolved</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {rootCauseAnalysis.length > 0 && (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Top Root Causes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left border-b">
                      <th className="pb-2 font-medium">Root Cause</th>
                      <th className="pb-2 font-medium text-center">Occurrences</th>
                      <th className="pb-2 font-medium text-center">Linked Issues</th>
                      <th className="pb-2 font-medium text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rootCauseAnalysis.map((rc, index) => (
                      <tr key={index} className="border-b last:border-0">
                        <td className="py-2">{rc.name}</td>
                        <td className="py-2 text-center font-medium">{rc.occurrences}</td>
                        <td className="py-2 text-center">{rc.linkedIssues}</td>
                        <td className="py-2 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded text-xs ${rc.isResolved ? "bg-green-500/10 text-green-500" : "bg-orange-500/10 text-orange-500"}`}>
                            {rc.isResolved ? "Resolved" : "Active"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
