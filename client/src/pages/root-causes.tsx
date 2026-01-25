import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { RootCause, Issue } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Trash2, Edit, AlertTriangle, CheckCircle, TrendingUp } from "lucide-react";

export default function RootCauses() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCause, setEditingCause] = useState<RootCause | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: rootCauses = [], isLoading } = useQuery<RootCause[]>({
    queryKey: ["/api/root-causes"],
  });

  const { data: issues = [] } = useQuery<Issue[]>({
    queryKey: ["/api/issues"],
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<RootCause>) => apiRequest("POST", "/api/root-causes", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/root-causes"] });
      setIsDialogOpen(false);
      toast({ title: "Root cause created successfully" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: Partial<RootCause> & { id: number }) =>
      apiRequest("PATCH", `/api/root-causes/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/root-causes"] });
      setEditingCause(null);
      setIsDialogOpen(false);
      toast({ title: "Root cause updated successfully" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/root-causes/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/root-causes"] });
      toast({ title: "Root cause deleted successfully" });
    },
  });

  const filteredCauses = rootCauses.filter((rc) =>
    rc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rc.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getLinkedIssuesCount = (rootCauseId: number) => {
    return issues.filter((i) => i.rootCauseId === rootCauseId).length;
  };

  const totalOccurrences = rootCauses.reduce((sum, rc) => sum + (rc.occurrenceCount || 0), 0);
  const resolvedCount = rootCauses.filter((rc) => rc.isResolved).length;
  const unresolvedCount = rootCauses.length - resolvedCount;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      category: formData.get("category") as string,
      preventiveMeasure: formData.get("preventiveMeasure") as string,
      isResolved: formData.get("isResolved") === "on",
    };

    if (editingCause) {
      updateMutation.mutate({ id: editingCause.id, ...data });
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

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <Search className="h-6 w-6" /> Root Cause Analysis
          </h1>
          <p className="text-muted-foreground mt-1">Identify and eliminate recurring issues to maintain system health.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) setEditingCause(null); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-root-cause">
              <Plus className="h-4 w-4 mr-2" /> Add Root Cause
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingCause ? "Edit Root Cause" : "Add New Root Cause"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input id="name" name="name" defaultValue={editingCause?.name || ""} required data-testid="input-root-cause-name" />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" defaultValue={editingCause?.description || ""} data-testid="input-root-cause-description" />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Input id="category" name="category" defaultValue={editingCause?.category || ""} placeholder="e.g., Database, UI, Integration" data-testid="input-root-cause-category" />
              </div>
              <div>
                <Label htmlFor="preventiveMeasure">Preventive Measure</Label>
                <Textarea id="preventiveMeasure" name="preventiveMeasure" defaultValue={editingCause?.preventiveMeasure || ""} placeholder="Steps to prevent this issue from recurring" data-testid="input-root-cause-measure" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="isResolved" name="isResolved" defaultChecked={editingCause?.isResolved || false} className="rounded" />
                <Label htmlFor="isResolved">Marked as Resolved</Label>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); setEditingCause(null); }}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-submit-root-cause">
                  {editingCause ? "Update" : "Add"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card data-testid="card-stat-total-causes">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-blue-500/10">
                <TrendingUp className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{totalOccurrences}</div>
                <div className="text-sm text-muted-foreground">Total Occurrences</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-unresolved">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-red-500/10">
                <AlertTriangle className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{unresolvedCount}</div>
                <div className="text-sm text-muted-foreground">Unresolved Causes</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-resolved">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-green-500/10">
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{resolvedCount}</div>
                <div className="text-sm text-muted-foreground">Resolved Causes</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search root causes..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 max-w-md"
          data-testid="input-search-root-causes"
        />
      </div>

      {filteredCauses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Root Causes Found</h3>
            <p className="text-muted-foreground">
              {rootCauses.length === 0 ? "Start identifying root causes to track recurring issues." : "No results match your search."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredCauses.map((rc) => {
            const linkedIssues = getLinkedIssuesCount(rc.id);
            const maxOccurrences = Math.max(...rootCauses.map((r) => r.occurrenceCount || 1));
            const progressValue = ((rc.occurrenceCount || 1) / maxOccurrences) * 100;
            
            return (
              <Card key={rc.id} className="hover-elevate" data-testid={`card-root-cause-${rc.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-medium">{rc.name}</h3>
                        {rc.isResolved ? (
                          <Badge variant="outline" className="text-green-500 border-green-500">Resolved</Badge>
                        ) : (
                          <Badge variant="outline" className="text-orange-500 border-orange-500">Active</Badge>
                        )}
                        {rc.category && <Badge variant="secondary">{rc.category}</Badge>}
                      </div>
                      {rc.description && (
                        <p className="text-sm text-muted-foreground mb-3">{rc.description}</p>
                      )}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Occurrences: {rc.occurrenceCount || 1}</span>
                          <span className="text-muted-foreground">Linked Issues: {linkedIssues}</span>
                        </div>
                        <Progress value={progressValue} className="h-2" />
                      </div>
                      {rc.preventiveMeasure && (
                        <div className="mt-3 p-2 rounded bg-muted/50 text-sm">
                          <strong>Preventive Measure:</strong> {rc.preventiveMeasure}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => { setEditingCause(rc); setIsDialogOpen(true); }}
                        data-testid={`button-edit-root-cause-${rc.id}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteMutation.mutate(rc.id)}
                        data-testid={`button-delete-root-cause-${rc.id}`}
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
    </div>
  );
}
