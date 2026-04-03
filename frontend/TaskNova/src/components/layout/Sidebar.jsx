import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  Tag,
  Brain,
  BarChart2,
  User,
  ChevronLeft,
  ChevronRight,
  X,
  Zap,
} from "lucide-react";
import Avatar from "../ui/Avatar";
import { useAuth } from "../../context/AuthContext";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Tasks", href: "/tasks", icon: CheckSquare },
  { label: "Categories", href: "/categories", icon: Tag },
  { label: "AI Insights", href: "/ai-insights", icon: Brain },
  { label: "Analytics", href: "/analytics", icon: BarChart2 },
  { label: "Profile", href: "/profile", icon: User },
];

const Sidebar = ({ isOpen, onClose, isCollapsed, onToggleCollapsed }) => {
  const { user } = useAuth();

  return (
    <>
      {/* Mobile overlay backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 lg:hidden z-30"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static h-screen bg-white border-r border-gray-200 transition-all duration-300 z-40 flex flex-col ${
          isCollapsed ? "w-20" : "w-64"
        } ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-6 lg:py-8 border-b border-gray-200">
          {isCollapsed ? (
            <div className="flex items-center justify-center w-full">
              <Zap className="w-6 h-6 text-indigo-600" />
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <Zap className="w-6 h-6 text-indigo-600" />
                <span className="text-lg font-bold text-gray-900">
                  TaskNova
                </span>
              </div>
              <button
                className="lg:hidden text-gray-400 hover:text-gray-600"
                onClick={onClose}
              >
                <X className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-6 overflow-y-auto">
          <ul className="space-y-2">
            {NAV_ITEMS.map(({ label, href, icon: Icon }) => (
              <li key={href}>
                <NavLink
                  to={href}
                  onClick={() => window.innerWidth < 1024 && onClose()}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors group ${
                      isActive
                        ? "bg-indigo-50 text-indigo-600 font-medium"
                        : "text-gray-600 hover:bg-gray-100"
                    }`
                  }
                  title={isCollapsed ? label : undefined}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {!isCollapsed && <span>{label}</span>}
                  {isCollapsed && (
                    <div className="absolute left-20 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      {label}
                    </div>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Collapse Toggle (Desktop only) */}
        <div className="hidden lg:block px-3 py-4 border-t border-gray-200">
          <button
            onClick={onToggleCollapsed}
            className="w-full flex items-center justify-center p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            title={isCollapsed ? "Expand" : "Collapse"}
          >
            {isCollapsed ? (
              <ChevronRight className="w-5 h-5" />
            ) : (
              <ChevronLeft className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* User Info */}
        {user && (
          <div
            className={`px-4 py-4 border-t border-gray-200 ${
              isCollapsed ? "flex justify-center" : ""
            }`}
          >
            {isCollapsed ? (
              <Avatar user={user} size="md" />
            ) : (
              <div className="flex items-center gap-3">
                <Avatar user={user} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {user.first_name} {user.last_name}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{user.email}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
