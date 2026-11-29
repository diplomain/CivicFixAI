import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  BarChart3,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Wrench,
  Sparkles,
  Building2,
  Layers,
  History,
  Award,
  Flame,
  PlusCircle
} from "lucide-react";

export default function DashboardSidebar({
  role = "USER",
  activeTab,
  onTabChange,
  counts = {},
}) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const citizenTabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "my-reports", label: "My Complaints", icon: FileText, badge: counts.mine },
    { id: "nearby", label: "Nearby Issues", icon: MapPin, badge: counts.nearby },
    { id: "analytics", label: "Community Analytics", icon: BarChart3 },
    { id: "activity", label: "Live Activity", icon: History },
    { id: "leaderboard", label: "Civic Karma", icon: Award },
  ];

  const adminTabs = [
    { id: "pending", label: "Pending Approvals", icon: Clock, badge: counts.pending, alert: counts.pending > 0 },
    { id: "active", label: "Active Grievances", icon: FileText, badge: counts.active },
    { id: "analytics", label: "City Analytics", icon: BarChart3 },
    { id: "departments", label: "Departments", icon: Building2 },
    { id: "assignments", label: "Engineer Dispatch", icon: Wrench },
    { id: "users", label: "Citizen Directory", icon: Users },
    { id: "logs", label: "Audit Logs", icon: History },
    { id: "archive", label: "Resolved Archive", icon: CheckCircle2 },
  ];

  const engineerTabs = [
    { id: "all", label: "All Assigned", icon: FileText, badge: counts.total },
    { id: "assigned", label: "New Work Orders", icon: Clock, badge: counts.assigned, alert: counts.assigned > 0 },
    { id: "in_progress", label: "In Progress", icon: Wrench, badge: counts.inProgress },
    { id: "completed", label: "Resolved Work", icon: CheckCircle2, badge: counts.resolved },
    { id: "overdue", label: "SLA Escalations", icon: AlertTriangle, badge: counts.overdue, alert: counts.overdue > 0 },
  ];

  const tabs =
    role === "ADMIN"
      ? adminTabs
      : role === "ENGINEER"
      ? engineerTabs
      : citizenTabs;

  return (
    <aside
      className={`cf-role-sidebar cf-glass hidden lg:flex flex-col border border-white/15 bg-[#0C162B]/80 backdrop-blur-2xl shadow-2xl transition-all duration-300 rounded-3xl p-3 shrink-0 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-2 border-b border-white/10">
        {!collapsed && (
          <div className="flex items-center gap-2 px-2">
            <div className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
              {role === "ADMIN" ? "Admin Ops" : role === "ENGINEER" ? "Field Hub" : "Citizen Portal"}
            </span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="mx-auto flex h-7 w-7 items-center justify-center rounded-xl text-slate-300 hover:bg-white/10 hover:text-white transition border border-transparent hover:border-white/10 cursor-pointer"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 custom-scrollbar overflow-y-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`w-full flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-xs font-bold transition-all duration-200 cursor-pointer ${
                isActive
                  ? "bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-500 text-white shadow-lg shadow-blue-600/30 border border-cyan-400/40"
                  : "text-slate-300 hover:bg-white/10 hover:text-white border border-transparent hover:border-white/10 backdrop-blur-md"
              } ${collapsed ? "justify-center px-2" : ""}`}
              title={collapsed ? tab.label : undefined}
            >
              <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-white" : "text-cyan-400/80"}`} />
              {!collapsed && <span className="flex-1 text-left truncate">{tab.label}</span>}

              {!collapsed && tab.badge !== undefined && tab.badge > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold border ${
                    isActive
                      ? "bg-white/20 text-white border-white/30"
                      : tab.alert
                      ? "bg-rose-500/80 text-white border-rose-400/60 animate-pulse shadow-md shadow-rose-900/50"
                      : "bg-white/10 text-cyan-200 border-white/15"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Quick Action Footer */}
      <div className="pt-3 border-t border-white/10 mt-2 space-y-1.5">
        {role === "USER" && !collapsed && (
          <Link
            to="/report"
            className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 p-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/30 transition hover:shadow-cyan-400/40 border border-white/20"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Submit Complaint</span>
          </Link>
        )}
        <Link
          to="/map"
          className={`flex items-center gap-2 rounded-2xl p-2.5 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition border border-transparent hover:border-white/10 backdrop-blur-md ${
            collapsed ? "justify-center" : ""
          }`}
          title="Interactive Map"
        >
          <MapPin className="h-4 w-4 text-cyan-400" />
          {!collapsed && <span>Open Live Map</span>}
        </Link>
      </div>
    </aside>
  );
}
