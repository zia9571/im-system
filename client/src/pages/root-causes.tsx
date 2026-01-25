import { useQuery } from "@tanstack/react-query";
import type { Issue, Department, TeamMember } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { 
  AlertTriangle, 
  TrendingUp, 
  Building, 
  Tag, 
  Clock,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  Repeat
} from "lucide-react";

interface PatternAnalysis {
  type: "category" | "department" | "reporter" | "time";
  name: string;
  count: number;
  percentage: number;
  trend: "up" | "down" | "stable";
  issues: Issue[];
}

export default function RootCauses() {
  const { data: issues = [], isLoading: issuesLoading } = useQuery<Issue[]>({
    queryKey: ["/api/issues"],
  });

  const { data: departments = [] } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
  });

  const { data: teamMembers = [] } = useQuery<TeamMember[]>({
    queryKey: ["/api/team-members"],
  });

  const isLoading = issuesLoading;

  // Calculate stats
  const totalIssues = issues.length;
  const openIssues = issues.filter(i => i.status === "open" || i.status === "in_progress").length;
  const resolvedIssues = issues.filter(i => i.status === "resolved" || i.status === "closed").length;
  const urgentIssues = issues.filter(i => i.priority === "urgent" || i.priority === "high").length;

  // Analyze patterns by category
  const categoryPatterns: PatternAnalysis[] = (() => {
    const categoryMap = new Map<string, Issue[]>();
    issues.forEach(issue => {
      const category = issue.category || "Uncategorized";
      if (!categoryMap.has(category)) categoryMap.set(category, []);
      categoryMap.get(category)!.push(issue);
    });
    
    return Array.from(categoryMap.entries())
      .map(([name, issueList]) => ({
        type: "category" as const,
        name,
        count: issueList.length,
        percentage: totalIssues > 0 ? (issueList.length / totalIssues) * 100 : 0,
        trend: issueList.length > 3 ? "up" as const : "stable" as const,
        issues: issueList,
      }))
      .sort((a, b) => b.count - a.count);
  })();

  // Analyze patterns by department
  const departmentPatterns: PatternAnalysis[] = (() => {
    const deptMap = new Map<number | null, Issue[]>();
    issues.forEach(issue => {
      if (!deptMap.has(issue.departmentId)) deptMap.set(issue.departmentId, []);
      deptMap.get(issue.departmentId)!.push(issue);
    });
    
    return Array.from(deptMap.entries())
      .map(([deptId, issueList]) => {
        const dept = departments.find(d => d.id === deptId);
        return {
          type: "department" as const,
          name: dept?.name || "Unassigned",
          count: issueList.length,
          percentage: totalIssues > 0 ? (issueList.length / totalIssues) * 100 : 0,
          trend: issueList.length > 5 ? "up" as const : issueList.length < 2 ? "down" as const : "stable" as const,
          issues: issueList,
        };
      })
      .sort((a, b) => b.count - a.count);
  })();

  // Analyze patterns by reporter
  const reporterPatterns: PatternAnalysis[] = (() => {
    const reporterMap = new Map<string, Issue[]>();
    issues.forEach(issue => {
      const reporter = issue.reportedBy || "Unknown";
      if (!reporterMap.has(reporter)) reporterMap.set(reporter, []);
      reporterMap.get(reporter)!.push(issue);
    });
    
    return Array.from(reporterMap.entries())
      .map(([name, issueList]) => ({
        type: "reporter" as const,
        name,
        count: issueList.length,
        percentage: totalIssues > 0 ? (issueList.length / totalIssues) * 100 : 0,
        trend: "stable" as const,
        issues: issueList,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  })();

  // Find recurring issue patterns (similar titles)
  const recurringPatterns = (() => {
    const wordMap = new Map<string, Issue[]>();
    issues.forEach(issue => {
      const words = issue.title.toLowerCase().split(/\s+/);
      words.forEach(word => {
        if (word.length > 3) {
          if (!wordMap.has(word)) wordMap.set(word, []);
          wordMap.get(word)!.push(issue);
        }
      });
    });
    
    return Array.from(wordMap.entries())
      .filter(([_, issueList]) => issueList.length >= 2)
      .map(([word, issueList]) => ({
        keyword: word,
        count: issueList.length,
        issues: issueList,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  })();

  // Top issues by priority that are still open
  const topPriorityIssues = issues
    .filter(i => i.status === "open" || i.status === "in_progress")
    .sort((a, b) => {
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
      return (priorityOrder[a.priority as keyof typeof priorityOrder] || 3) - 
             (priorityOrder[b.priority as keyof typeof priorityOrder] || 3);
    })
    .slice(0, 5);

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-64" />)}
        </div>
      </div>
    );
  }

  const TrendIcon = ({ trend }: { trend: "up" | "down" | "stable" }) => {
    if (trend === "up") return <ArrowUpRight className="h-4 w-4 text-red-500" />;
    if (trend === "down") return <ArrowDownRight className="h-4 w-4 text-green-500" />;
    return null;
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
          <BarChart3 className="h-6 w-6" /> Root Cause Analysis
        </h1>
        <p className="text-muted-foreground mt-1">
          Automatic analysis of issue patterns to identify and eliminate recurring problems
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card data-testid="card-stat-total">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-blue-500/10">
                <TrendingUp className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{totalIssues}</div>
                <div className="text-sm text-muted-foreground">Total Issues</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-open">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-yellow-500/10">
                <Clock className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{openIssues}</div>
                <div className="text-sm text-muted-foreground">Open Issues</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-urgent">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-red-500/10">
                <AlertTriangle className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{urgentIssues}</div>
                <div className="text-sm text-muted-foreground">High Priority</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-categories">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-purple-500/10">
                <Tag className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{categoryPatterns.length}</div>
                <div className="text-sm text-muted-foreground">Categories</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {totalIssues === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Issues to Analyze</h3>
            <p className="text-muted-foreground">
              Once issues are created, this dashboard will automatically identify patterns and root causes.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Issues by Category */}
          <Card data-testid="card-category-analysis">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Tag className="h-5 w-5" /> Issues by Category
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {categoryPatterns.length === 0 ? (
                <p className="text-sm text-muted-foreground">No categories found. Add categories to issues for better analysis.</p>
              ) : (
                categoryPatterns.slice(0, 6).map((pattern, idx) => (
                  <div key={pattern.name} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant={idx === 0 ? "default" : "secondary"}>{pattern.name}</Badge>
                        <TrendIcon trend={pattern.trend} />
                      </div>
                      <span className="text-sm font-medium">{pattern.count} issues ({pattern.percentage.toFixed(0)}%)</span>
                    </div>
                    <Progress value={pattern.percentage} className="h-2" />
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Issues by Department */}
          <Card data-testid="card-department-analysis">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Building className="h-5 w-5" /> Issues by Department
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {departmentPatterns.length === 0 ? (
                <p className="text-sm text-muted-foreground">No department data available.</p>
              ) : (
                departmentPatterns.slice(0, 6).map((pattern, idx) => (
                  <div key={pattern.name} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant={idx === 0 ? "destructive" : "outline"}>{pattern.name}</Badge>
                        <TrendIcon trend={pattern.trend} />
                      </div>
                      <span className="text-sm font-medium">{pattern.count} issues ({pattern.percentage.toFixed(0)}%)</span>
                    </div>
                    <Progress value={pattern.percentage} className="h-2" />
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Recurring Keywords */}
          <Card data-testid="card-recurring-patterns">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Repeat className="h-5 w-5" /> Recurring Keywords
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recurringPatterns.length === 0 ? (
                <p className="text-sm text-muted-foreground">Not enough data to identify recurring patterns yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {recurringPatterns.map((pattern) => (
                    <Badge 
                      key={pattern.keyword} 
                      variant="secondary" 
                      className="text-sm py-1 px-3"
                    >
                      {pattern.keyword} 
                      <span className="ml-1 bg-primary/20 rounded-full px-2 text-xs">{pattern.count}</span>
                    </Badge>
                  ))}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-4">
                Keywords appearing in multiple issue titles may indicate systemic problems.
              </p>
            </CardContent>
          </Card>

          {/* Top Reporters */}
          <Card data-testid="card-reporter-analysis">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-5 w-5" /> Top Issue Reporters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {reporterPatterns.length === 0 ? (
                <p className="text-sm text-muted-foreground">No reporter data available.</p>
              ) : (
                reporterPatterns.map((pattern, idx) => (
                  <div key={pattern.name} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        idx === 0 ? "bg-primary text-primary-foreground" : "bg-muted"
                      }`}>
                        {idx + 1}
                      </div>
                      <span className="font-medium">{pattern.name}</span>
                    </div>
                    <Badge variant="outline">{pattern.count} issues</Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Critical Issues Needing Attention */}
          <Card className="lg:col-span-2" data-testid="card-critical-issues">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <AlertTriangle className="h-5 w-5 text-red-500" /> Critical Issues Needing Attention
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topPriorityIssues.length === 0 ? (
                <p className="text-sm text-muted-foreground">No open high-priority issues. Great job!</p>
              ) : (
                <div className="space-y-3">
                  {topPriorityIssues.map((issue) => {
                    const dept = departments.find(d => d.id === issue.departmentId);
                    return (
                      <div key={issue.id} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">{issue.title}</span>
                            <Badge variant={issue.priority === "urgent" ? "destructive" : "outline"} className="capitalize">
                              {issue.priority}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            {dept && <span>{dept.name}</span>}
                            {issue.category && <span>{issue.category}</span>}
                            <Badge variant="secondary" className="capitalize">{issue.status.replace("_", " ")}</Badge>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Insights Summary */}
          <Card className="lg:col-span-2" data-testid="card-insights">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-5 w-5" /> Key Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {categoryPatterns.length > 0 && (
                  <div className="p-4 rounded-lg bg-muted/50">
                    <h4 className="font-medium mb-2">Most Common Category</h4>
                    <p className="text-lg font-bold text-primary">{categoryPatterns[0].name}</p>
                    <p className="text-sm text-muted-foreground">{categoryPatterns[0].count} issues ({categoryPatterns[0].percentage.toFixed(0)}% of total)</p>
                  </div>
                )}
                {departmentPatterns.length > 0 && (
                  <div className="p-4 rounded-lg bg-muted/50">
                    <h4 className="font-medium mb-2">Most Affected Department</h4>
                    <p className="text-lg font-bold text-primary">{departmentPatterns[0].name}</p>
                    <p className="text-sm text-muted-foreground">{departmentPatterns[0].count} issues reported</p>
                  </div>
                )}
                <div className="p-4 rounded-lg bg-muted/50">
                  <h4 className="font-medium mb-2">Resolution Rate</h4>
                  <p className="text-lg font-bold text-primary">
                    {totalIssues > 0 ? ((resolvedIssues / totalIssues) * 100).toFixed(0) : 0}%
                  </p>
                  <p className="text-sm text-muted-foreground">{resolvedIssues} of {totalIssues} issues resolved</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
