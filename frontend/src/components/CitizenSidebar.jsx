import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  MapPin,
  PlusCircle,
  UserCircle,
  Users,
} from "lucide-react";

/**
 * Compact, high-contrast Citizen Sidebar + Mobile Strip.
 * Strictly follows the streamlined 7-item Citizen Portal navigation without duplicate actions.
 */
export default function CitizenSidebar({
  activeSection,
  onSelectSection,
  counts = {},
}) {
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    {
      id: "my-reports",
      label: "Dashboard",
      icon: LayoutDashboard,
      type: "tab",
      tab: "my-reports",
    },
    {
      id: "complaints",
      label: "My Complaints",
      icon: FileText,
      badge: counts.myIssues,
      type: "tab",
      tab: "complaints",
    },
    {
      id: "report-new",
      label: "Report an Issue",
      icon: PlusCircle,
      type: "route",
      to: "/report",
    },
    {
      id: "smart-map",
      label: "Smart City Map",
      icon: MapPin,
      type: "route",
      to: "/map",
    },
    {
      id: "community",
      label: "Community",
      icon: Users,
      type: "tab",
      tab: "community",
    },
    {
      id: "notifications",
      label: "Notifications",
      icon: Bell,
      badge: counts.notifications,
      type: "tab",
      tab: "notifications",
    },
    {
      id: "profile",
      label: "My Profile",
      icon: UserCircle,
      type: "route",
      to: "/profile",
    },
  ];

  const handleTab = (item) => {
    onSelectSection(item.tab);
  };

  return (
    <>
      {/* Desktop Compact Glass Sidebar */}
      <aside
        aria-label="Citizen portal navigation"
        className={`hidden lg:flex flex-col shrink-0 transition-all duration-200 ${
          collapsed ? "w-[78px]" : "w-[248px]"
        }`}
      >
        <div className="sticky top-24 cf-aurora-panel rounded-2xl p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between px-2 py-1.5 border-b border-[var(--cp-border)]">
            {!collapsed && (
              <span className="text-xs font-bold uppercase tracking-wider text-[#245FCC] dark:text-[#36D9F5]">
                Citizen Portal
              </span>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="ml-auto flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] text-[var(--cp-text-secondary)] hover:text-[var(--cp-text)] transition cursor-pointer"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          </div>

          <nav className="flex flex-col gap-1 py-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              const itemCls = `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-[#245FCC]/12 dark:bg-[#5B8EFF]/18 text-[#245FCC] dark:text-[#F5F7FF] border border-[#245FCC]/30 dark:border-[#5B8EFF]/40 font-semibold"
                  : "text-[var(--cp-text-secondary)] hover:bg-[var(--cp-bg-secondary)] hover:text-[var(--cp-text)] border border-transparent"
              }`;

              const inner = (
                <>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      isActive
                        ? "bg-[#245FCC] dark:bg-[#5B8EFF] text-white dark:text-[#080D1C]"
                        : "bg-[var(--cp-bg-secondary)] text-[#245FCC] dark:text-[#36D9F5]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  {!collapsed && (
                    <span className="flex flex-1 items-center justify-between gap-2 truncate">
                      <span className="truncate">{item.label}</span>
                      {typeof item.badge === "number" && item.badge > 0 && (
                        <span className="rounded-full bg-[#245FCC]/15 dark:bg-[#5B8EFF]/25 px-2 py-0.5 text-xs font-semibold text-[#245FCC] dark:text-[#36D9F5]">
                          {item.badge}
                        </span>
                      )}
                    </span>
                  )}
                </>
              );

              if (item.type === "route") {
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    title={collapsed ? item.label : undefined}
                    className={itemCls}
                  >
                    {inner}
                  </Link>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTab(item)}
                  title={collapsed ? item.label : undefined}
                  className={`${itemCls} w-full text-left cursor-pointer`}
                >
                  {inner}
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Mobile / Tablet Compact Navigation Bar */}
      <nav
        aria-label="Citizen portal mobile navigation"
        className="lg:hidden mb-4 overflow-x-auto no-scrollbar"
      >
        <div className="inline-flex min-w-full items-center gap-1.5 cf-aurora-panel rounded-2xl p-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const pillCls = `inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
              isActive
                ? "bg-[#245FCC] dark:bg-[#5B8EFF] text-white dark:text-[#080D1C]"
                : "text-[var(--cp-text-secondary)] hover:bg-[var(--cp-bg-secondary)] hover:text-[var(--cp-text)]"
            }`;

            if (item.type === "route") {
              return (
                <Link key={item.id} to={item.to} className={pillCls}>
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTab(item)}
                className={`${pillCls} cursor-pointer`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
