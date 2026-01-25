import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Project, Department, TeamMember } from "@shared/schema";
import { PROJECT_PHASES } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Plus, Rocket, Download, List, LayoutGrid, GripVertical, ArrowRight, Trash2, Edit } from "lucide-react";
import { format } from "date-fns";

const priorityColors: Record<string, string> = {
  low: "bg-slate-400",
  medium: "bg-blue-400",
  high: "bg-orange-400",
  urgent: "bg-red-400",
};

const phaseColors: Record<string, string> = {
  system_gathering: "bg-purple-500",
  development: "bg-blue-500",
  testing_security: "bg-yellow-500",
  deployment: "bg-orange-500",
  review: "bg-pink-500",
  stakeholder_notification: "bg-cyan-500",
  completed: "bg-green-500",
};

export default function Projects() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");

  const { data: projects = [], isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: departments = [] } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
  });

  const { data: teamMembers = [] } = useQuery<TeamMember[]>({
    queryKey: ["/api/team-members"],
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Project>) => apiRequest("POST", "/api/projects", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      setIsDialogOpen(false);
      toast({ title: "Project created successfully" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: Partial<Project> & { id: number }) =>
      apiRequest("PATCH", `/api/projects/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      setEditingProject(null);
      setIsDialogOpen(false);
      toast({ title: "Project updated successfully" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/projects/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({ title: "Project deleted successfully" });
    },
  });

  const moveToNextPhase = (project: Project) => {
    const currentIndex = PROJECT_PHASES.findIndex((p) => p.id === project.phase);
    if (currentIndex < PROJECT_PHASES.length - 1) {
      const nextPhase = PROJECT_PHASES[currentIndex + 1].id;
      updateMutation.mutate({ id: project.id, phase: nextPhase });
    }
  };

  const handleExport = () => {
    const headers = ["ID", "Title", "Department", "Phase", "Priority", "Requested By", "Assignee", "Created At"];
    const rows = projects.map((project) => [
      project.id,
      project.title,
      departments.find((d) => d.id === project.departmentId)?.name || "",
      PROJECT_PHASES.find((p) => p.id === project.phase)?.name || project.phase,
      project.priority,
      project.requestedBy || "",
      teamMembers.find((m) => m.id === project.assigneeId)?.name || "",
      project.createdAt ? format(new Date(project.createdAt), "yyyy-MM-dd") : "",
    ]);
    
    const csvContent = [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `projects-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Projects exported to CSV" });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      departmentId: parseInt(formData.get("departmentId") as string) || null,
      priority: formData.get("priority") as string,
      phase: formData.get("phase") as string,
      requestedBy: formData.get("requestedBy") as string,
      assigneeId: parseInt(formData.get("assigneeId") as string) || null,
      requirements: formData.get("requirements") as string,
      estimatedHours: parseInt(formData.get("estimatedHours") as string) || 1,
    };

    if (editingProject) {
      updateMutation.mutate({ id: editingProject.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-7 gap-4">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => <Skeleton key={i} className="h-64" />)}
        </div>
      </div>
    );
  }

  const getProjectsByPhase = (phaseId: string) => projects.filter((p) => p.phase === phaseId);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <Rocket className="h-6 w-6" /> New Implementations
          </h1>
          <p className="text-muted-foreground mt-1">Technology Go-Live workflow for new system implementations.</p>
        </div>
        <div className="flex gap-2">
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "kanban" | "list")}>
            <TabsList>
              <TabsTrigger value="kanban" data-testid="tab-kanban">
                <LayoutGrid className="h-4 w-4" />
              </TabsTrigger>
              <TabsTrigger value="list" data-testid="tab-list">
                <List className="h-4 w-4" />
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Button variant="outline" onClick={handleExport} data-testid="button-export-projects">
            <Download className="h-4 w-4 mr-2" /> Export
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) setEditingProject(null); }}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-project">
                <Plus className="h-4 w-4 mr-2" /> New Project
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingProject ? "Edit Project" : "Create New Implementation"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label htmlFor="title">Project Title</Label>
                    <Input id="title" name="title" defaultValue={editingProject?.title || ""} required data-testid="input-project-title" />
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" name="description" defaultValue={editingProject?.description || ""} data-testid="input-project-description" />
                  </div>
                  <div>
                    <Label htmlFor="departmentId">Department</Label>
                    <Select name="departmentId" defaultValue={editingProject?.departmentId?.toString() || ""}>
                      <SelectTrigger data-testid="select-project-department">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map((dept) => (
                          <SelectItem key={dept.id} value={dept.id.toString()}>{dept.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="phase">Phase</Label>
                    <Select name="phase" defaultValue={editingProject?.phase || "system_gathering"}>
                      <SelectTrigger data-testid="select-project-phase">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PROJECT_PHASES.map((phase) => (
                          <SelectItem key={phase.id} value={phase.id}>{phase.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select name="priority" defaultValue={editingProject?.priority || "medium"}>
                      <SelectTrigger data-testid="select-project-priority">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="requestedBy">Requested By</Label>
                    <Input id="requestedBy" name="requestedBy" defaultValue={editingProject?.requestedBy || ""} data-testid="input-project-requester" />
                  </div>
                  <div>
                    <Label htmlFor="assigneeId">Assignee</Label>
                    <Select name="assigneeId" defaultValue={editingProject?.assigneeId?.toString() || ""}>
                      <SelectTrigger data-testid="select-project-assignee">
                        <SelectValue placeholder="Select assignee" />
                      </SelectTrigger>
                      <SelectContent>
                        {teamMembers.map((member) => (
                          <SelectItem key={member.id} value={member.id.toString()}>{member.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="estimatedHours">Estimated Hours</Label>
                    <Input id="estimatedHours" name="estimatedHours" type="number" defaultValue={editingProject?.estimatedHours || 1} data-testid="input-project-hours" />
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor="requirements">Requirements</Label>
                    <Textarea id="requirements" name="requirements" defaultValue={editingProject?.requirements || ""} data-testid="input-project-requirements" />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); setEditingProject(null); }}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-submit-project">
                    {editingProject ? "Update" : "Create"} Project
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {viewMode === "kanban" ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {PROJECT_PHASES.map((phase) => {
            const phaseProjects = getProjectsByPhase(phase.id);
            return (
              <div key={phase.id} className="flex-shrink-0 w-72" data-testid={`kanban-column-${phase.id}`}>
                <Card className="h-full">
                  <CardHeader className="p-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full ${phaseColors[phase.id]}`} />
                      {phase.name}
                      <Badge variant="secondary" className="ml-auto">{phaseProjects.length}</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-2 space-y-2 min-h-[200px]">
                    {phaseProjects.map((project) => {
                      const department = departments.find((d) => d.id === project.departmentId);
                      return (
                        <Card key={project.id} className="hover-elevate cursor-pointer" data-testid={`card-project-${project.id}`}>
                          <CardContent className="p-3">
                            <div className="flex items-start justify-between mb-2">
                              <GripVertical className="h-4 w-4 text-muted-foreground" />
                              <div className="flex gap-1">
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { setEditingProject(project); setIsDialogOpen(true); }}>
                                  <Edit className="h-3 w-3" />
                                </Button>
                                {phase.id !== "completed" && (
                                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => moveToNextPhase(project)}>
                                    <ArrowRight className="h-3 w-3" />
                                  </Button>
                                )}
                              </div>
                            </div>
                            <h4 className="font-medium text-sm mb-1 line-clamp-2">{project.title}</h4>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span className={`w-2 h-2 rounded-full ${priorityColors[project.priority]}`} />
                              <span>{project.priority}</span>
                            </div>
                            {department && <Badge variant="outline" className="mt-2 text-xs">{department.name}</Badge>}
                          </CardContent>
                        </Card>
                      );
                    })}
                    {phaseProjects.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground text-sm">
                        No projects
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-3 font-medium">Title</th>
                    <th className="text-left p-3 font-medium">Phase</th>
                    <th className="text-left p-3 font-medium">Department</th>
                    <th className="text-left p-3 font-medium">Priority</th>
                    <th className="text-left p-3 font-medium">Assignee</th>
                    <th className="text-left p-3 font-medium">Created</th>
                    <th className="text-left p-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => {
                    const department = departments.find((d) => d.id === project.departmentId);
                    const assignee = teamMembers.find((m) => m.id === project.assigneeId);
                    const phaseName = PROJECT_PHASES.find((p) => p.id === project.phase)?.name || project.phase;
                    return (
                      <tr key={project.id} className="border-t hover:bg-muted/30" data-testid={`row-project-${project.id}`}>
                        <td className="p-3 font-medium">{project.title}</td>
                        <td className="p-3">
                          <Badge className={phaseColors[project.phase] + " text-white"}>{phaseName}</Badge>
                        </td>
                        <td className="p-3">{department?.name || "-"}</td>
                        <td className="p-3">
                          <Badge variant="outline" className="capitalize">{project.priority}</Badge>
                        </td>
                        <td className="p-3">{assignee?.name || "-"}</td>
                        <td className="p-3">{project.createdAt ? format(new Date(project.createdAt), "MMM d, yyyy") : "-"}</td>
                        <td className="p-3">
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={() => { setEditingProject(project); setIsDialogOpen(true); }}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(project.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
