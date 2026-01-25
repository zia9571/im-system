import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Issue, Department, TeamMember, RootCause } from "@shared/schema";
import { ISSUE_STATUSES } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Plus, Bug, Search, Filter, Trash2, Edit, Download, FileSpreadsheet, List, LayoutGrid, GripVertical } from "lucide-react";
import { format as formatDate } from "date-fns";
import { exportData, type ExportFormat } from "@/lib/export";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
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

const statusColors: Record<string, string> = {
  open: "bg-yellow-500",
  in_progress: "bg-blue-500",
  resolved: "bg-green-500",
  closed: "bg-slate-500",
};

const STATUS_DISPLAY = [
  { id: "open", name: "Open", color: "bg-yellow-500" },
  { id: "in_progress", name: "In Progress", color: "bg-blue-500" },
  { id: "resolved", name: "Resolved", color: "bg-green-500" },
  { id: "closed", name: "Closed", color: "bg-slate-500" },
] as const;

function SortableIssueCard({ issue, department, onEdit }: { issue: Issue; department?: Department; onEdit: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: issue.id.toString(),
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
      data-testid={`card-issue-kanban-${issue.id}`}
    >
      <CardContent className="p-3">
        <div className="flex items-start justify-between mb-2">
          <div {...attributes} {...listeners} data-testid={`drag-handle-issue-${issue.id}`}>
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onEdit} data-testid={`button-edit-kanban-issue-${issue.id}`}>
            <Edit className="h-3 w-3" />
          </Button>
        </div>
        <h4 className="font-medium text-sm mb-1 line-clamp-2">{issue.title}</h4>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className={`w-2 h-2 rounded-full ${priorityColors[issue.priority]}`} />
          <span className="capitalize">{issue.priority}</span>
        </div>
        {department && <Badge variant="outline" className="mt-2 text-xs">{department.name}</Badge>}
        {issue.category && <Badge variant="secondary" className="mt-2 ml-1 text-xs">{issue.category}</Badge>}
      </CardContent>
    </Card>
  );
}

function DroppableColumn({ status, issues, departments, onEdit }: { 
  status: typeof STATUS_DISPLAY[number]; 
  issues: Issue[]; 
  departments: Department[];
  onEdit: (issue: Issue) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${status.id}`,
    data: { type: "column", statusId: status.id },
  });

  return (
    <div className="flex-shrink-0 w-72" data-testid={`kanban-column-${status.id}`}>
      <Card className={`h-full transition-colors ${isOver ? "ring-2 ring-primary" : ""}`}>
        <CardHeader className="p-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${status.color}`} />
            {status.name}
            <Badge variant="secondary" className="ml-auto">{issues.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent 
          ref={setNodeRef}
          className={`p-2 space-y-2 min-h-[200px] transition-colors ${isOver ? "bg-primary/5" : ""}`}
        >
          <SortableContext items={issues.map(i => i.id.toString())} strategy={verticalListSortingStrategy}>
            {issues.map((issue) => {
              const department = departments.find((d) => d.id === issue.departmentId);
              return (
                <SortableIssueCard
                  key={issue.id}
                  issue={issue}
                  department={department}
                  onEdit={() => onEdit(issue)}
                />
              );
            })}
          </SortableContext>
          {issues.length === 0 && (
            <div className={`text-center py-8 text-muted-foreground text-sm border-2 border-dashed rounded-md ${isOver ? "border-primary bg-primary/10" : ""}`}>
              Drop here
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function Issues() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingIssue, setEditingIssue] = useState<Issue | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [activeIssue, setActiveIssue] = useState<Issue | null>(null);
  
  // Form state for controlled Select components
  const [formDepartment, setFormDepartment] = useState<string>("");
  const [formPriority, setFormPriority] = useState<string>("medium");
  const [formStatus, setFormStatus] = useState<string>("open");
  const [formAssignee, setFormAssignee] = useState<string>("");
  const [formRootCause, setFormRootCause] = useState<string>("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const { data: issues = [], isLoading } = useQuery<Issue[]>({
    queryKey: ["/api/issues"],
  });

  const { data: departments = [] } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
  });

  const { data: teamMembers = [] } = useQuery<TeamMember[]>({
    queryKey: ["/api/team-members"],
  });

  const { data: rootCauses = [] } = useQuery<RootCause[]>({
    queryKey: ["/api/root-causes"],
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Issue>) => apiRequest("POST", "/api/issues", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/issues"] });
      setIsDialogOpen(false);
      toast({ title: "Issue created successfully" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: Partial<Issue> & { id: number }) =>
      apiRequest("PATCH", `/api/issues/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/issues"] });
      setEditingIssue(null);
      setIsDialogOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/issues/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/issues"] });
      toast({ title: "Issue deleted successfully" });
    },
  });

  const filteredIssues = issues.filter((issue) => {
    const matchesSearch = issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || issue.status === statusFilter;
    const matchesDepartment = departmentFilter === "all" || issue.departmentId?.toString() === departmentFilter;
    return matchesSearch && matchesStatus && matchesDepartment;
  });

  const handleDragStart = (event: DragStartEvent) => {
    const issue = issues.find(i => i.id.toString() === event.active.id);
    setActiveIssue(issue || null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveIssue(null);

    if (!over) return;

    const issueId = parseInt(active.id as string);
    const issue = issues.find(i => i.id === issueId);
    if (!issue) return;

    let targetStatus: string | null = null;

    const overId = over.id as string;
    if (overId.startsWith("column-")) {
      targetStatus = overId.replace("column-", "");
    } else {
      const overIssue = issues.find(i => i.id.toString() === overId);
      if (overIssue) {
        targetStatus = overIssue.status;
      }
    }

    if (targetStatus && targetStatus !== issue.status) {
      updateMutation.mutate({ id: issue.id, status: targetStatus });
      toast({ title: `Moved to ${STATUS_DISPLAY.find(s => s.id === targetStatus)?.name}` });
    }
  };

  const handleExport = (exportFormat: ExportFormat) => {
    const headers = ["ID", "Title", "Department", "Status", "Priority", "Reported By", "Category", "Created At"];
    const rows = filteredIssues.map((issue) => [
      issue.id,
      issue.title,
      departments.find((d) => d.id === issue.departmentId)?.name || "",
      issue.status,
      issue.priority,
      issue.reportedBy || "",
      issue.category || "",
      issue.createdAt ? formatDate(new Date(issue.createdAt), "yyyy-MM-dd") : "",
    ]);
    
    exportData({ filename: "issues", headers, rows, format: exportFormat });
    toast({ title: `Issues exported to ${exportFormat.toUpperCase()}` });
  };

  const resetFormState = () => {
    setFormDepartment("");
    setFormPriority("medium");
    setFormStatus("open");
    setFormAssignee("");
    setFormRootCause("");
  };

  const initFormState = (issue: Issue | null) => {
    if (issue) {
      setFormDepartment(issue.departmentId?.toString() || "");
      setFormPriority(issue.priority || "medium");
      setFormStatus(issue.status || "open");
      setFormAssignee(issue.assigneeId?.toString() || "");
      setFormRootCause(issue.rootCauseId?.toString() || "");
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
      status: formStatus,
      reportedBy: formData.get("reportedBy") as string,
      assigneeId: formAssignee ? parseInt(formAssignee) : null,
      rootCauseId: formRootCause ? parseInt(formRootCause) : null,
      category: formData.get("category") as string,
      resolution: formData.get("resolution") as string,
    };

    if (editingIssue) {
      updateMutation.mutate({ id: editingIssue.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}
        </div>
      </div>
    );
  }

  const renderKanbanBoard = () => (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STATUS_DISPLAY.map((status) => {
          const statusIssues = filteredIssues.filter(i => i.status === status.id);
          return (
            <DroppableColumn
              key={status.id}
              status={status}
              issues={statusIssues}
              departments={departments}
              onEdit={(issue) => { setEditingIssue(issue); initFormState(issue); setIsDialogOpen(true); }}
            />
          );
        })}
      </div>
      <DragOverlay>
        {activeIssue ? (
          <Card className="w-72 shadow-lg">
            <CardContent className="p-3">
              <h4 className="font-medium text-sm mb-1 line-clamp-2">{activeIssue.title}</h4>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className={`w-2 h-2 rounded-full ${priorityColors[activeIssue.priority]}`} />
                <span className="capitalize">{activeIssue.priority}</span>
              </div>
            </CardContent>
          </Card>
        ) : null}
      </DragOverlay>
    </DndContext>
  );

  const renderListView = () => (
    <>
      {filteredIssues.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Bug className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Issues Found</h3>
            <p className="text-muted-foreground">
              {issues.length === 0 ? "Create your first issue to get started." : "No issues match your filters."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredIssues.map((issue) => {
            const department = departments.find((d) => d.id === issue.departmentId);
            const assignee = teamMembers.find((m) => m.id === issue.assigneeId);
            const rootCause = rootCauses.find((rc) => rc.id === issue.rootCauseId);
            
            return (
              <Card key={issue.id} className="hover-elevate" data-testid={`card-issue-${issue.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`w-2 h-2 rounded-full ${priorityColors[issue.priority]}`} />
                        <h3 className="font-medium truncate">{issue.title}</h3>
                        <Badge variant="outline" className={statusColors[issue.status] + " text-white"}>
                          {issue.status.replace("_", " ")}
                        </Badge>
                      </div>
                      {issue.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{issue.description}</p>
                      )}
                      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                        {department && <Badge variant="secondary">{department.name}</Badge>}
                        {assignee && <span>Assigned to: {assignee.name}</span>}
                        {issue.reportedBy && <span>Reported by: {issue.reportedBy}</span>}
                        {rootCause && <Badge variant="outline" className="text-orange-500 border-orange-500">RC: {rootCause.name}</Badge>}
                        {issue.createdAt && <span>{formatDate(new Date(issue.createdAt), "MMM d, yyyy")}</span>}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => { setEditingIssue(issue); initFormState(issue); setIsDialogOpen(true); }}
                        data-testid={`button-edit-issue-${issue.id}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteMutation.mutate(issue.id)}
                        data-testid={`button-delete-issue-${issue.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <Bug className="h-6 w-6" /> Issues
          </h1>
          <p className="text-muted-foreground mt-1">Track and manage system issues from all departments.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "list" | "kanban")}>
            <TabsList>
              <TabsTrigger value="list" data-testid="tab-list-view">
                <List className="h-4 w-4 mr-1" /> List
              </TabsTrigger>
              <TabsTrigger value="kanban" data-testid="tab-kanban-view">
                <LayoutGrid className="h-4 w-4 mr-1" /> Board
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" data-testid="button-export-issues">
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
            if (!open) { setEditingIssue(null); resetFormState(); }
          }}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-issue" onClick={() => initFormState(null)}>
                <Plus className="h-4 w-4 mr-2" /> New Issue
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingIssue ? "Edit Issue" : "Report New Issue"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label htmlFor="title">Title</Label>
                    <Input id="title" name="title" defaultValue={editingIssue?.title || ""} required data-testid="input-issue-title" />
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" name="description" defaultValue={editingIssue?.description || ""} data-testid="input-issue-description" />
                  </div>
                  <div>
                    <Label htmlFor="departmentId">Department</Label>
                    <Select value={formDepartment} onValueChange={setFormDepartment}>
                      <SelectTrigger data-testid="select-issue-department">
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
                    <Label htmlFor="priority">Priority</Label>
                    <Select value={formPriority} onValueChange={setFormPriority}>
                      <SelectTrigger data-testid="select-issue-priority">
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
                    <Label htmlFor="status">Status</Label>
                    <Select value={formStatus} onValueChange={setFormStatus}>
                      <SelectTrigger data-testid="select-issue-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="reportedBy">Reported By</Label>
                    <Input id="reportedBy" name="reportedBy" defaultValue={editingIssue?.reportedBy || ""} data-testid="input-issue-reporter" />
                  </div>
                  <div>
                    <Label htmlFor="assigneeId">Assignee</Label>
                    <Select value={formAssignee} onValueChange={setFormAssignee}>
                      <SelectTrigger data-testid="select-issue-assignee">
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
                    <Label htmlFor="rootCauseId">Root Cause (if identified)</Label>
                    <Select value={formRootCause} onValueChange={setFormRootCause}>
                      <SelectTrigger data-testid="select-issue-root-cause">
                        <SelectValue placeholder="Select root cause" />
                      </SelectTrigger>
                      <SelectContent>
                        {rootCauses.map((rc) => (
                          <SelectItem key={rc.id} value={rc.id.toString()}>{rc.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Input id="category" name="category" defaultValue={editingIssue?.category || ""} data-testid="input-issue-category" />
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor="resolution">Resolution Notes</Label>
                    <Textarea id="resolution" name="resolution" defaultValue={editingIssue?.resolution || ""} data-testid="input-issue-resolution" />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); setEditingIssue(null); }}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-submit-issue">
                    {editingIssue ? "Update" : "Create"} Issue
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search issues..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            data-testid="input-search-issues"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40" data-testid="filter-status">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
          <SelectTrigger className="w-40" data-testid="filter-department">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map((dept) => (
              <SelectItem key={dept.id} value={dept.id.toString()}>{dept.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {viewMode === "kanban" ? renderKanbanBoard() : renderListView()}
    </div>
  );
}
