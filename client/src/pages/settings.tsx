import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Department, TeamMember } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Settings as SettingsIcon, Building2, Users, Plus, Trash2, Edit, Palette, Sun, Moon, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useTheme, colorThemes, type ColorTheme } from "@/components/theme-provider";

export default function Settings() {
  const { toast } = useToast();
  const { theme, colorTheme, setTheme, setColorTheme } = useTheme();
  const [deptDialogOpen, setDeptDialogOpen] = useState(false);
  const [memberDialogOpen, setMemberDialogOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);

  const { data: departments = [] } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
  });

  const { data: teamMembers = [] } = useQuery<TeamMember[]>({
    queryKey: ["/api/team-members"],
  });

  const createDeptMutation = useMutation({
    mutationFn: (data: Partial<Department>) => apiRequest("POST", "/api/departments", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/departments"] });
      setDeptDialogOpen(false);
      setEditingDept(null);
      toast({ title: "Department created successfully" });
    },
  });

  const updateDeptMutation = useMutation({
    mutationFn: ({ id, ...data }: Partial<Department> & { id: number }) =>
      apiRequest("PATCH", `/api/departments/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/departments"] });
      setDeptDialogOpen(false);
      setEditingDept(null);
      toast({ title: "Department updated successfully" });
    },
  });

  const deleteDeptMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/departments/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/departments"] });
      toast({ title: "Department deleted successfully" });
    },
  });

  const createMemberMutation = useMutation({
    mutationFn: (data: Partial<TeamMember>) => apiRequest("POST", "/api/team-members", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/team-members"] });
      setMemberDialogOpen(false);
      setEditingMember(null);
      toast({ title: "Team member added successfully" });
    },
  });

  const updateMemberMutation = useMutation({
    mutationFn: ({ id, ...data }: Partial<TeamMember> & { id: number }) =>
      apiRequest("PATCH", `/api/team-members/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/team-members"] });
      setMemberDialogOpen(false);
      setEditingMember(null);
      toast({ title: "Team member updated successfully" });
    },
  });

  const deleteMemberMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/team-members/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/team-members"] });
      toast({ title: "Team member removed successfully" });
    },
  });

  const handleDeptSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      color: formData.get("color") as string || "#3B82F6",
    };

    if (editingDept) {
      updateDeptMutation.mutate({ id: editingDept.id, ...data });
    } else {
      createDeptMutation.mutate(data);
    }
  };

  const handleMemberSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      role: formData.get("role") as string,
      departmentId: parseInt(formData.get("departmentId") as string) || null,
    };

    if (editingMember) {
      updateMemberMutation.mutate({ id: editingMember.id, ...data });
    } else {
      createMemberMutation.mutate(data);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
          <SettingsIcon className="h-6 w-6" /> Settings
        </h1>
        <p className="text-muted-foreground mt-1">Manage departments, team members, and system configuration.</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Departments
            </CardTitle>
            <CardDescription>Manage departments that report issues and request implementations.</CardDescription>
          </div>
          <Dialog open={deptDialogOpen} onOpenChange={(open) => { setDeptDialogOpen(open); if (!open) setEditingDept(null); }}>
            <DialogTrigger asChild>
              <Button size="sm" data-testid="button-add-department">
                <Plus className="h-4 w-4 mr-1" /> Add
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingDept ? "Edit Department" : "Add Department"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleDeptSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" name="name" defaultValue={editingDept?.name || ""} required data-testid="input-dept-name" />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Input id="description" name="description" defaultValue={editingDept?.description || ""} data-testid="input-dept-description" />
                </div>
                <div>
                  <Label htmlFor="color">Color</Label>
                  <div className="flex gap-2">
                    <Input id="color" name="color" type="color" defaultValue={editingDept?.color || "#3B82F6"} className="w-16 h-10 p-1" data-testid="input-dept-color" />
                    <Input defaultValue={editingDept?.color || "#3B82F6"} disabled className="flex-1" />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => { setDeptDialogOpen(false); setEditingDept(null); }}>Cancel</Button>
                  <Button type="submit" disabled={createDeptMutation.isPending || updateDeptMutation.isPending} data-testid="button-submit-dept">
                    {editingDept ? "Update" : "Add"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {departments.length > 0 ? (
            <div className="space-y-2">
              {departments.map((dept) => (
                <div key={dept.id} className="flex items-center justify-between p-3 rounded-md bg-muted/30" data-testid={`dept-item-${dept.id}`}>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: dept.color || "#3B82F6" }} />
                    <div>
                      <div className="font-medium">{dept.name}</div>
                      {dept.description && <div className="text-xs text-muted-foreground">{dept.description}</div>}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => { setEditingDept(dept); setDeptDialogOpen(true); }} data-testid={`button-edit-dept-${dept.id}`}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteDeptMutation.mutate(dept.id)} data-testid={`button-delete-dept-${dept.id}`}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No departments configured. Add departments to organize issues and projects.
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="h-4 w-4" />
              Team Members
            </CardTitle>
            <CardDescription>Manage team members who can be assigned to issues and projects.</CardDescription>
          </div>
          <Dialog open={memberDialogOpen} onOpenChange={(open) => { setMemberDialogOpen(open); if (!open) setEditingMember(null); }}>
            <DialogTrigger asChild>
              <Button size="sm" data-testid="button-add-member">
                <Plus className="h-4 w-4 mr-1" /> Add
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingMember ? "Edit Team Member" : "Add Team Member"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleMemberSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="memberName">Name</Label>
                  <Input id="memberName" name="name" defaultValue={editingMember?.name || ""} required data-testid="input-member-name" />
                </div>
                <div>
                  <Label htmlFor="memberEmail">Email</Label>
                  <Input id="memberEmail" name="email" type="email" defaultValue={editingMember?.email || ""} data-testid="input-member-email" />
                </div>
                <div>
                  <Label htmlFor="memberRole">Role</Label>
                  <Input id="memberRole" name="role" defaultValue={editingMember?.role || ""} placeholder="e.g., Developer, Manager" data-testid="input-member-role" />
                </div>
                <div>
                  <Label htmlFor="memberDept">Department</Label>
                  <Select name="departmentId" defaultValue={editingMember?.departmentId?.toString() || ""}>
                    <SelectTrigger data-testid="select-member-dept">
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((dept) => (
                        <SelectItem key={dept.id} value={dept.id.toString()}>{dept.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => { setMemberDialogOpen(false); setEditingMember(null); }}>Cancel</Button>
                  <Button type="submit" disabled={createMemberMutation.isPending || updateMemberMutation.isPending} data-testid="button-submit-member">
                    {editingMember ? "Update" : "Add"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {teamMembers.length > 0 ? (
            <div className="space-y-2">
              {teamMembers.map((member) => {
                const dept = departments.find((d) => d.id === member.departmentId);
                return (
                  <div key={member.id} className="flex items-center justify-between p-3 rounded-md bg-muted/30" data-testid={`member-item-${member.id}`}>
                    <div>
                      <div className="font-medium">{member.name}</div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {member.email && <span>{member.email}</span>}
                        {member.role && <Badge variant="secondary" className="text-xs">{member.role}</Badge>}
                        {dept && <Badge variant="outline" className="text-xs">{dept.name}</Badge>}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => { setEditingMember(member); setMemberDialogOpen(true); }} data-testid={`button-edit-member-${member.id}`}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => deleteMemberMutation.mutate(member.id)} data-testid={`button-delete-member-${member.id}`}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No team members added. Add team members to assign issues and projects.
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Appearance
          </CardTitle>
          <CardDescription>Customize the look and feel of the application.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label className="text-sm font-medium mb-3 block">Theme Mode</Label>
            <div className="flex gap-2">
              <Button
                variant={theme === "light" ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("light")}
                className="flex-1"
                data-testid="button-theme-light"
              >
                <Sun className="h-4 w-4 mr-2" />
                Light
                {theme === "light" && <Check className="h-4 w-4 ml-2" />}
              </Button>
              <Button
                variant={theme === "dark" ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("dark")}
                className="flex-1"
                data-testid="button-theme-dark"
              >
                <Moon className="h-4 w-4 mr-2" />
                Dark
                {theme === "dark" && <Check className="h-4 w-4 ml-2" />}
              </Button>
            </div>
          </div>
          <div>
            <Label className="text-sm font-medium mb-3 block">Accent Color</Label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {colorThemes.map((ct) => (
                <button
                  key={ct.id}
                  onClick={() => {
                    setColorTheme(ct.id);
                    toast({ title: `Theme changed to ${ct.name}` });
                  }}
                  className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all hover-elevate ${
                    colorTheme === ct.id ? "border-primary" : "border-transparent"
                  }`}
                  data-testid={`button-color-${ct.id}`}
                >
                  <div
                    className="w-8 h-8 rounded-full shadow-sm"
                    style={{ backgroundColor: ct.primary }}
                  />
                  <span className="text-xs font-medium">{ct.name}</span>
                  {colorTheme === ct.id && (
                    <Check className="h-3 w-3 text-primary" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <SettingsIcon className="h-4 w-4" />
            System Information
          </CardTitle>
          <CardDescription>Implementation & Maintenance System</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Application:</span>
              <span className="ml-2 font-medium">I&M System</span>
            </div>
            <div>
              <span className="text-muted-foreground">Version:</span>
              <span className="ml-2 font-medium">1.0.0</span>
            </div>
            <div>
              <span className="text-muted-foreground">Departments:</span>
              <span className="ml-2 font-medium">{departments.length}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Team Members:</span>
              <span className="ml-2 font-medium">{teamMembers.length}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
