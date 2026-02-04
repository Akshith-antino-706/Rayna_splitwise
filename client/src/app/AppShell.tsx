import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { navRoutes } from "./routes";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  GraduationCap,
  MapPin,
  Users,
  CreditCard,
  Bell,
  Menu,
  X,
  ChevronLeft,
  Plane,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

interface AppShellProps {
  children: React.ReactNode;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  school: GraduationCap,
  trips: MapPin,
  students: Users,
  payments: CreditCard,
  reminders: Bell,
};

export default function AppShell({ children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out",
          sidebarOpen ? "w-64" : "w-16",
          mobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0"
        )}
      >
        {/* Logo section */}
        <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-4">
          <div
            className={cn(
              "flex items-center gap-3",
              !sidebarOpen && "justify-center w-full"
            )}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-teal-500 text-white shadow-lg animate-pulse-glow">
              <Plane className="h-5 w-5" />
            </div>
            {sidebarOpen && (
              <div className="flex flex-col">
                <span className="font-semibold text-lg text-sidebar-foreground">
                  Rayna College
                </span>
                <span className="text-xs text-sidebar-muted">Trip Planner</span>
              </div>
            )}
          </div>

          {/* Close button for mobile */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-sidebar-foreground hover:bg-sidebar-accent"
            onClick={toggleMobileMenu}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Management label */}
        {sidebarOpen && (
          <div className="px-4 py-3">
            <span className="text-xs font-medium uppercase tracking-wider text-sidebar-muted">
              Management
            </span>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3">
          {navRoutes.map((route) => {
            const Icon = route.icon ? iconMap[route.icon] : null;
            const isActive = location.pathname === route.path;

            return (
              <NavLink
                key={route.path}
                to={route.path}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                  !sidebarOpen && "justify-center px-0"
                )}
              >
                {Icon && <Icon className="h-5 w-5 flex-shrink-0" />}
                {sidebarOpen && <span>{route.title}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Theme Toggle */}
        <div className="border-t border-sidebar-border px-3 py-2">
          <ThemeToggle collapsed={!sidebarOpen} />
        </div>

        {/* Footer */}
        <div className="border-t border-sidebar-border p-4">
          {sidebarOpen && (
            <p className="text-xs text-sidebar-muted">
              ✈️ Adventure awaits!
            </p>
          )}
        </div>

        {/* Collapse button - desktop only */}
        <div className="hidden md:flex border-t border-sidebar-border p-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className={cn(
              "w-full justify-center text-sidebar-foreground hover:bg-sidebar-accent/50",
              sidebarOpen && "justify-start"
            )}
          >
            <ChevronLeft
              className={cn(
                "h-4 w-4 transition-transform",
                !sidebarOpen && "rotate-180"
              )}
            />
            {sidebarOpen && <span className="ml-2">Collapse</span>}
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <main
        className={cn(
          "flex-1 transition-all duration-300 ease-in-out min-w-0 overflow-hidden",
          sidebarOpen ? "md:ml-64" : "md:ml-16"
        )}
      >
        {/* Mobile header */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 md:hidden">
          <Button variant="ghost" size="icon" onClick={toggleMobileMenu}>
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2">
            <Plane className="h-5 w-5 text-sky-500" />
            <span className="font-semibold">Rayna College</span>
          </div>
        </header>

        {/* Page content */}
        <div className="p-4 md:p-6 lg:p-8 w-full max-w-full overflow-x-hidden">{children}</div>
      </main>
    </div>
  );
}
