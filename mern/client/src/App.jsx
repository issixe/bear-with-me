import { Outlet, useLocation } from "react-router-dom";
import AppSidebar from "./interfaces/components/layout/AppSidebar";

const App = () => {
  const { pathname } = useLocation();
  const showSidebar = !["/learn", "/module-complete"].includes(pathname);
  const contentClassName =
    pathname === "/learn"
      ? "min-w-0 flex-1"
      : "min-w-0 flex-1 p-4 sm:p-6 md:p-8";

  return (
    <div className="min-h-screen w-full bg-[var(--background)] md:flex">
      {showSidebar && <AppSidebar />}
      <div className={contentClassName}>
        <Outlet />
      </div>
    </div>
  );
};
export default App;
