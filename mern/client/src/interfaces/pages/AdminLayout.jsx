import { Outlet } from "react-router-dom";
import employeesIcon from "../../assets/employees.png";
import homepageIcon from "../../assets/homepage.png";
import manageIcon from "../../assets/manage.png";
import settingsIcon from "../../assets/settings.png";
import AppSidebar from "../components/layout/AppSidebar";

const adminNavigation = [
  { to: "/admin", label: "Overview", icon: homepageIcon, end: true },
  {
    to: "/admin/employees",
    label: "Employees",
    icon: employeesIcon,
    end: true,
  },
  { to: "/admin/manage", label: "Manage", icon: manageIcon, end: true },
  { to: "/admin/settings", label: "Settings", icon: settingsIcon, end: true },
];

export default function AdminLayout() {
  return (
    <div className="min-h-dvh w-full bg-[var(--background)] text-[#24413B] md:flex">
      <AppSidebar items={adminNavigation} />
      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-5xl px-6 py-8 lg:px-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
