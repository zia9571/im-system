import { useLocation, Link } from "wouter";
import {
  LayoutDashboard,
  ListTodo,
  Users,
  Calendar,
  Settings,
  CheckSquare,
  Clock,
  AlertTriangle,
  BarChart3,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";

const mainNavItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "All Tasks",
    url: "/tasks",
    icon: ListTodo,
  },
  {
    title: "Calendar",
    url: "/calendar",
    icon: Calendar,
  },
  {
    title: "Team",
    url: "/team",
    icon: Users,
  },
  {
    title: "Reports",
    url: "/reports",
    icon: BarChart3,
  },
];

const taskViews = [
  {
    title: "In Progress",
    url: "/tasks?status=in_progress",
    icon: Clock,
    color: "text-blue-500",
  },
  {
    title: "Completed",
    url: "/tasks?status=completed",
    icon: CheckSquare,
    color: "text-green-500",
  },
  {
    title: "Urgent",
    url: "/tasks?priority=urgent",
    icon: AlertTriangle,
    color: "text-red-500",
  },
];

interface AppSidebarProps {
  taskCounts?: {
    total: number;
    inProgress: number;
    completed: number;
    urgent: number;
  };
}

export function AppSidebar({ taskCounts }: AppSidebarProps) {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
            <CheckSquare className="h-4 w-4 text-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold" data-testid="text-app-name">TaskFlow</span>
            <span className="text-xs text-muted-foreground">Management System</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url || (item.url !== "/" && location.startsWith(item.url))}
                  >
                    <Link href={item.url} data-testid={`link-nav-${item.title.toLowerCase().replace(/\s+/g, "-")}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                      {item.title === "All Tasks" && taskCounts && (
                        <Badge variant="secondary" className="ml-auto">
                          {taskCounts.total}
                        </Badge>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Quick Views</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {taskViews.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link href={item.url} data-testid={`link-view-${item.title.toLowerCase().replace(/\s+/g, "-")}`}>
                      <item.icon className={`h-4 w-4 ${item.color}`} />
                      <span>{item.title}</span>
                      {taskCounts && (
                        <Badge variant="outline" className="ml-auto">
                          {item.title === "In Progress"
                            ? taskCounts.inProgress
                            : item.title === "Completed"
                            ? taskCounts.completed
                            : taskCounts.urgent}
                        </Badge>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link href="/settings" data-testid="link-settings">
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
