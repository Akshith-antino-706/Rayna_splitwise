// App routes configuration
import { Navigate } from "react-router-dom";
import DashboardPage from "@/pages/DashboardPage";
import SchoolsPage from "@/pages/SchoolsPage";
import TripsPage from "@/pages/TripsPage";
import StudentsPage from "@/pages/StudentsPage";
import PaymentsPage from "@/pages/PaymentsPage";
import RemindersPage from "@/pages/RemindersPage";

export interface RouteConfig {
  path: string;
  element: React.ReactNode;
  title: string;
  showInNav?: boolean;
  icon?: string;
}

export const routes: RouteConfig[] = [
  {
    path: "/",
    element: <Navigate to="/dashboard" replace />,
    title: "Home",
    showInNav: false,
  },
  {
    path: "/dashboard",
    element: <DashboardPage />,
    title: "Dashboard",
    showInNav: true,
    icon: "dashboard",
  },
  {
    path: "/schools",
    element: <SchoolsPage />,
    title: "Schools",
    showInNav: true,
    icon: "school",
  },
  {
    path: "/trips",
    element: <TripsPage />,
    title: "Trips",
    showInNav: true,
    icon: "trips",
  },
  {
    path: "/students",
    element: <StudentsPage />,
    title: "Students",
    showInNav: true,
    icon: "students",
  },
  {
    path: "/payments",
    element: <PaymentsPage />,
    title: "Payments",
    showInNav: true,
    icon: "payments",
  },
  {
    path: "/reminders",
    element: <RemindersPage />,
    title: "Reminders",
    showInNav: true,
    icon: "reminders",
  },
];

export const navRoutes = routes.filter((r) => r.showInNav);
