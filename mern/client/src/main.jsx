import * as React from "react";
import * as ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App";
import Admin from "./interfaces/pages/Admin";
import AdminLayout from "./interfaces/pages/AdminLayout";
import ComingSoon from "./interfaces/pages/ComingSoon";
import Home from "./interfaces/pages/Home";
import Learn from "./interfaces/pages/Learn";
import ModuleComplete from "./interfaces/pages/ModuleComplete";
import "./index.css";
import { ServicesProvider } from "./interfaces/context/ServicesContext";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      {
        path: "leaderboard",
        element: <ComingSoon title="Leaderboard" />,
      },
      { path: "profile", element: <ComingSoon title="Profile" /> },
      { path: "settings", element: <ComingSoon title="Settings" /> },
      { path: "learn", element: <Learn /> },
      { path: "module-complete", element: <ModuleComplete /> },
      // add new pages here, e.g. { path: "about", element: <About /> }
    ],
  },
  {
    path: "/admin",
    element: <AdminLayout />,
    children: [
      { index: true, element: <Admin /> },
      {
        path: "employees",
        element: (
          <ComingSoon
            title="Employees"
            description="Employee profiles and progress will be available here."
          />
        ),
      },
      {
        path: "manage",
        element: (
          <ComingSoon
            title="Manage"
            description="Lesson and conversation management tools will be available here."
          />
        ),
      },
      {
        path: "settings",
        element: (
          <ComingSoon
            title="Settings"
            description="Admin preferences and settings will be available here."
          />
        ),
      },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ServicesProvider>
      <RouterProvider router={router} />
    </ServicesProvider>
  </React.StrictMode>,
);
