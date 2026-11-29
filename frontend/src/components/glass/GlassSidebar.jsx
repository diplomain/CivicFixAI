import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import Logo from "../Logo.jsx";
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  Map,
  BarChart3,
  Bell,
  User,
  Users,
  ShieldCheck,
  Wrench,
  Building2,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  LogOut,
  FolderLock,
  Compass,
} from "lucide-react";

export default function GlassSidebar({ counts = {} }) {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  if (!user) return null;

  const role = user.role; // "USER" | "ADMIN" | "ENGINEER"

  const citizenItems = [
    { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
    { label: "Report Issue", to: "/report", icon: PlusCircle, highlight: true },
    { label: "My Issues", to: "/issues", icon: FileText, badge: counts.mine },
    { label: "Issue Map", to: "/map", icon: Map },
    { label: "My Analytics", to: "/analytics", icon: BarChart3 },
    { label: "My Profile", to: "/profile", icon: User },
  ];

  const adminItems = [
    { label: "Command Center", to: "/admin", icon: ShieldCheck },
    { label: "Issue Approvals", to: "/admin?tab=pending", icon: Clock, badge: counts.pending, alert: counts.pending > 0 },
    { label: "User Management", to: "/manage-users", icon: Users },
    { label: "User Analytics", to: "/admin/auth-analytics", icon: BarChart3 },
    { label: "Engineer Dispatch", to: "/admin?tab=assignments", icon: Wrench },
    { label: "Departments", to: "/manage-departments", icon: Building2 },
    { label: "City Map", to: "/map", icon: Map },
    { label: "Reports & Export", to: "/admin?tab=export", icon: FileText },
  ];

  const engineerItems = [
    { label: "Assigned Tasks", to: "/engineer?tab=all", icon: Wrench, badge: counts.assigned },
    { label: "Task Locations", to: "/map", icon: Map },
    { label: "Work Progress", to: "/engineer?tab=in_progress", icon: Clock, badge: counts.inProgress },
    { label: "Completed Work", to: "/engineer?tab=completed", icon: CheckCircle2, badge: counts.resolved },
    { label: "Performance", to: "/engineer?tab=reports", icon: BarChart3 },
    { label: "My Profile", to: "/profile", icon: User },
  ];

  const menuSections = [
    {
      title: role === "ADMIN" ? "ADMIN MENU" : role === "ENGINEER" ? "ENGINEER MENU" : "MAIN MENU · CITIZEN",
      items: role === "ADMIN" ? adminItems : role === "ENGINEER" ? engineerItems : citizenItems,
    },
  ];

  const isLinkActive = (to) => {
    const [path, query] = to.split("?");
    if (query) {
      return location.pathname === path && location.search.includes(query);
    }
    return location.pathname === path;
  };

  return (
    <aside
      className={`cf-role-sidebar relative isolate hidden lg:flex flex-col rounded-3xl border border-white/10 bg-[#10172A]/80 p-4 backdrop-blur-2xl shadow-2xl transition-all duration-300 shrink-0 my-3 ml-4 h-[calc(100vh-1.5rem)] sticky top-3 select-none ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between pb-4 border-b border-white/10">
        <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
          <Logo className="h-8 w-8 shrink-0 drop-shadow-[0_2px_8px_rgba(34,211,238,0.5)]" />
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-black tracking-tight text-white leading-none">
                Civic<span className="cf-gradient-text">Fix</span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 mt-0.5">
                Glass UI
              </span>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="flex h-7 w-7 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Role Pill */}
      {!collapsed && (
        <div className="my-3 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              {role === "ADMIN" ? "Admin Authority" : role === "ENGINEER" ? "Field Division" : "Verified Citizen"}
            </span>
          </div>
          <span className="text-[10px] text-cyan-400 font-mono font-bold">2.0</span>
        </div>
      )}

      {/* Navigation Menus */}
      <nav className="flex-1 space-y-6 overflow-y-auto custom-scrollbar pt-2">
        {menuSections.map((sec, sIdx) => (
          <div key={sIdx}>
            {!collapsed && (
              <h4 className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                {sec.title}
              </h4>
            )}

            <div className="space-y-1">
              {sec.items.map((item) => {
                const Icon = item.icon;
                const active = isLinkActive(item.to);

                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    title={collapsed ? item.label : undefined}
                    className={`group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-xs font-semibold transition-all duration-200 ${
                      active
                        ? "bg-gradient-to-r from-blue-600/30 to-cyan-500/20 text-white border border-cyan-400/40 shadow-lg shadow-cyan-500/10"
                        : item.highlight
                        ? "bg-blue-600 text-white hover:bg-blue-500 border border-blue-400/40 shadow-md shadow-blue-600/30 font-bold"
                        : "text-slate-300 hover:bg-white/[0.06] hover:text-white border border-transparent hover:border-white/10"
                    } ${collapsed ? "justify-center px-0" : ""}`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                        active ? "text-cyan-400" : item.highlight ? "text-white" : "text-slate-400 group-hover:text-cyan-400"
                      }`}
                    />

                    {!collapsed && (
                      <span className="truncate flex-1">{item.label}</span>
                    )}

                    {!collapsed && item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                          item.alert
                            ? "bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse"
                            : "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Footer Profile & Sign Out */}
      <div className="pt-3 border-t border-white/10 mt-auto">
        <div className={`flex items-center gap-2.5 ${collapsed ? "justify-center" : "justify-between"}`}>
          <Link
            to="/profile"
            className="flex items-center gap-2.5 overflow-hidden group hover:opacity-90"
            title="My Profile"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-xs font-black text-white shadow-md">
              {(user.name || "U").charAt(0).toUpperCase()}
            </div>
            {!collapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-white truncate group-hover:text-cyan-400 transition">
                  {user.name}
                </span>
                <span className="text-[10px] text-slate-400 truncate">{user.email}</span>
              </div>
            )}
          </Link>

          {!collapsed && (
            <button
              type="button"
              onClick={logout}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-400 hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-300 transition"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
