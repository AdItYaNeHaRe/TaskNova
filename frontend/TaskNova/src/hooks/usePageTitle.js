import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const PAGE_TITLES = {
  "/login": "Login",
  "/register": "Register",
  "/dashboard": "Dashboard",
  "/tasks": "My Tasks",
  "/tasks/:id": "Task Detail",
  "/categories": "Categories",
  "/ai-insights": "AI Insights",
  "/analytics": "Analytics",
  "/profile": "Profile",
};

const ROUTE_PATTERNS = [{ pattern: /^\/tasks\/\d+$/, title: "Task Detail" }];

export const usePageTitle = () => {
  const location = useLocation();
  const pathname = location.pathname;

  // Check dynamic patterns first
  for (const { pattern, title } of ROUTE_PATTERNS) {
    if (pattern.test(pathname)) {
      useEffect(() => {
        document.title = `TaskNova — ${title}`;
      }, []);
      return title;
    }
  }

  // Check static pages
  const title = PAGE_TITLES[pathname] || "TaskNova";

  useEffect(() => {
    document.title = title === "TaskNova" ? "TaskNova" : `TaskNova — ${title}`;
  }, [title]);

  return title;
};

export default usePageTitle;
