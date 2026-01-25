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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Plus, Rocket, Download, List, LayoutGrid, GripVertical, Trash2, Edit, FileSpreadsheet } from "lucide-react";
import { format as formatDate } from "date-fns";
import { exportData, type ExportFormat } from "@/lib/export";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useDroppable } from "@dnd-kit/core";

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

function SortableProjectCard({ project, department, onEdit }: { project: Project; department?: Department; onEdit: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: project.id.toString(),
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className="hover-elevate cursor-grab active:cursor-grabbing"
      data-testid={`card-project-${project.id}`}
    >
      <CardContent className="p-3">
        <div className="flex items-start justify-between mb-2">
          <div {...attributes} {...listeners}>
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onEdit}>
            <Edit className="h-3 w-3" />
          </Button>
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
}

function DroppableColumn({ phase, projects, departments, onEdit }: { 
  phase: typeof PROJECT_PHASES[number]; 
  projects: Project[]; 
  departments: Department[];
  onEdit: (project: Project) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${phase.id}`,
    data: { type: "column", phaseId: phase.id },
  });

  return (
    <div className="flex-shrink-0 w-72" data-testid={`kanban-column-${phase.id}`}>
      <Card className={`h-full transition-colors ${isOver ? "ring-2 ring-primary" : ""}`}>
        <CardHeader className="p-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${phaseColors[phase.id]}`} />
            {phase.name}
            <Badge variant="secondary" className="ml-auto">{projects.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent 
          ref={setNodeRef}
          className={`p-2 space-y-2 min-h-[200px] transition-colors ${isOver ? "bg-primary/5" : ""}`}
        >
          <SortableContext items={projects.map(p => p.id.toString())} strategy={verticalListSortingStrategy}>
            {projects.map((project) => {
              const department = departments.find((d) => d.id === project.departmentId);
              return (
                <SortableProjectCard
                  key={project.id}
                  project={project}
                  department={department}
                  onEdit={() => onEdit(project)}
                />
              );
            })}
          </SortableContext>
          {projects.length === 0 && (
            <div className={`text-center py-8 text-muted-foreground text-sm border-2 border-dashed rounded-md ${isOver ? "border-primary bg-primary/10" : ""}`}>
              Drop here
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function Projects() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  
  // Form state for controlled Select components
  const [formDepartment, setFormDepartment] = useState<string>("");
  const [formPriority, setFormPriority] = useState<string>("medium");
  const [formPhase, setFormPhase] = useState<string>("system_gathering");
  const [formAssignee, setFormAssignee] = useState<string>("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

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
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/projects/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({ title: "Project deleted successfully" });
    },
  });

  const handleDragStart = (event: DragStartEvent) => {
    const project = projects.find(p => p.id.toString() === event.active.id);
    setActiveProject(project || null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveProject(null);

    if (!over) return;

    const projectId = parseInt(active.id as string);
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    let targetPhase: string | null = null;

    // Check if dropped on a column (droppable)
    const overId = over.id as string;
    if (overId.startsWith("column-")) {
      targetPhase = overId.replace("column-", "");
    } else {
      // Dropped on another project card - get that project's phase
      const overProject = projects.find(p => p.id.toString() === overId);
      if (overProject) {
        targetPhase = overProject.phase;
      }
    }

    if (targetPhase && targetPhase !== project.phase) {
      updateMutation.mutate({ id: project.id, phase: targetPhase });
      toast({ title: `Moved to ${PROJECT_PHASES.find(p => p.id === targetPhase)?.name}` });
    }
  };

  const handleExport = (format: ExportFormat) => {
    const headers = ["ID", "Title", "Department", "Phase", "Priority", "Requested By", "Assignee", "Created At"];
    const rows = projects.map((project) => [
      project.id,
      project.title,
      departments.find((d) => d.id === project.departmentId)?.name || "",
      PROJECT_PHASES.find((p) => p.id === project.phase)?.name || project.phase,
      project.priority,
      project.requestedBy || "",
      teamMembers.find((m) => m.id === project.assigneeId)?.name || "",
      project.createdAt ? formatDate(new Date(project.createdAt), "yyyy-MM-dd") : "",
    ]);

    exportData({ filename: "projects", headers, rows, format });
    toast({ title: `Projects exported to ${format.toUpperCase()}` });
  };

  const resetFormState = () => {
    setFormDepartment("");
    setFormPriority("medium");
    setFormPhase("system_gathering");
    setFormAssignee("");
  };

  const initFormState = (project: Project | null) => {
    if (project) {
      setFormDepartment(project.departmentId?.toString() || "");
      setFormPriority(project.priority || "medium");
      setFormPhase(project.phase || "system_gathering");
      setFormAssignee(project.assigneeId?.toString() || "");
    } else {
      resetFormState();
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      departmentId: formDepartment ? parseInt(formDepartment) : null,
      priority: formPriority,
      phase: formPhase,
      requestedBy: formData.get("requestedBy") as string,
      assigneeId: formAssignee ? parseInt(formAssignee) : null,
      requirements: formData.get("requirements") as string,
      estimatedHours: parseInt(formData.get("estimatedHours") as string) || 1,
    };

    if (editingProject) {
      updateMutation.mutate({ id: editingProject.id, ...data });
      toast({ title: "Project updated successfully" });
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
          <p className="text-muted-foreground mt-1">Drag and drop projects between phases to update their status.</p>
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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" data-testid="button-export-projects">
                <Download className="h-4 w-4 mr-2" /> Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExport("xlsx")}>
                <FileSpreadsheet className="h-4 w-4 mr-2" /> Excel (.xlsx)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("csv")}>
                <Download className="h-4 w-4 mr-2" /> CSV (.csv)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Dialog open={isDialogOpen} onOpenChange={(open) => { 
            setIsDialogOpen(open); 
            if (!open) { setEditingProject(null); resetFormState(); }
          }}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-project" onClick={() => initFormState(null)}>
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
                    <Select value={formDepartment} onValueChange={setFormDepartment}>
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
                    <Select value={formPhase} onValueChange={setFormPhase}>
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
                    <Select value={formPriority} onValueChange={setFormPriority}>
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
                    <Select value={formAssignee} onValueChange={setFormAssignee}>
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
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 overflow-x-auto pb-4">
            {PROJECT_PHASES.map((phase) => (
              <DroppableColumn
                key={phase.id}
                phase={phase}
                projects={getProjectsByPhase(phase.id)}
                departments={departments}
                onEdit={(project) => { setEditingProject(project); initFormState(project); setIsDialogOpen(true); }}
              />
            ))}
          </div>
          <DragOverlay>
            {activeProject && (
              <Card className="w-64 opacity-90 shadow-lg">
                <CardContent className="p-3">
                  <h4 className="font-medium text-sm">{activeProject.title}</h4>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                    <span className={`w-2 h-2 rounded-full ${priorityColors[activeProject.priority]}`} />
                    <span>{activeProject.priority}</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </DragOverlay>
        </DndContext>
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
                        <td className="p-3">{project.createdAt ? formatDate(new Date(project.createdAt), "MMM d, yyyy") : "-"}</td>
                        <td className="p-3">
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={() => { setEditingProject(project); initFormState(project); setIsDialogOpen(true); }}>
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
