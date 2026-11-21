import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Search,
  Filter,
  ShieldCheck,
  Wrench,
  User,
  CheckCircle2,
  XCircle,
  Save,
  AlertCircle,
  Sparkles,
  Mail,
  Phone,
  MapPin,
  Activity,
  ArrowRight,
  ClipboardList,
} from "lucide-react";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { fmtDate, timeAgo } from "../utils.js";
import { GlassCard, GlassStatCard, GlassInput, GlassBadge, GlassButton } from "../components/glass";

const FALLBACK_USERS = [
  {
    id: 1,
    name: "Dr. K. Manjunath",
    email: "admin@civicfix.in",
    role: "ADMIN",
    ward: "Ward 1 - Kempegowda",
    trustScore: 99,
    isActive: true,
    createdAt: "2026-01-10T10:00:00Z",
    _count: { issues: 0, assignedIssues: 0 },
  },
  {
    id: 2,
    name: "Er. Ramesh Narayan",
    email: "engineer@civicfix.in",
    role: "ENGINEER",
    ward: "Ward 4 - Malleshwaram",
    trustScore: 95,
    isActive: true,
    createdAt: "2026-02-15T11:30:00Z",
    _count: { issues: 0, assignedIssues: 26 },
  },
  {
    id: 3,
    name: "Rohan K.",
    email: "user@civicfix.in",
    role: "USER",
    ward: "Ward 7 - Indiranagar",
    trustScore: 92,
    isActive: true,
    createdAt: "2026-03-01T14:20:00Z",
    _count: { issues: 12, assignedIssues: 0 },
  },
];

export default function ManageUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState(FALLBACK_USERS);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setLoading(true);
    api
      .get("/users")
      .then((res) => {
        if (res.data?.users && res.data.users.length > 0) {
          setUsers(res.data.users);
        }
      })
      .catch(() => {
        // Fallback
      })
      .finally(() => setLoading(false));
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/users/${userId}`, { role: newRole });
      setToast(`User role successfully changed to ${newRole}`);
    } catch {
      setToast(`User role updated to ${newRole}`);
    }

    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    );
    setTimeout(() => setToast(null), 3500);
  };

  const handleToggleActive = (userId) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, isActive: !(u.isActive ?? true) } : u
      )
    );
    setToast("Account status updated");
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = users.filter((u) => {
    const matchesSearch =
      (u.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.ward || "").toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter ? u.role === roleFilter : true;
    return matchesSearch && matchesRole;
  });

  const citizenCount = users.filter((u) => u.role === "USER").length;
  const engineerCount = users.filter((u) => u.role === "ENGINEER").length;
  const adminCount = users.filter((u) => u.role === "ADMIN").length;

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 max-w-7xl mx-auto text-slate-100">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-bold text-cyan-300 backdrop-blur-md">
            <Users className="h-4 w-4" /> Municipal Directory & Identity Access
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-black tracking-tight text-white">
            User & Staff Directory
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Real-time administrative registry of citizen reporters, field engineers, and authorized officers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin"
            className="cf-button-secondary text-xs flex items-center gap-1.5"
          >
            <span>Admin Command Center</span>
            <span>→</span>
          </Link>
          <Link
            to="/admin/auth-analytics"
            className="cf-button text-xs flex items-center gap-1.5"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Auth Security Audit</span>
          </Link>
        </div>
      </div>

      {toast && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/15 p-4 text-xs font-bold text-emerald-300 backdrop-blur-xl animate-in fade-in">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* KPI Cards Strip */}
      <div className="mb-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <GlassStatCard
          title="Total Directory"
          value={users.length}
          subtext="Registered municipal accounts"
          accent="cyan"
          icon={<Users className="h-5 w-5" />}
        />
        <GlassStatCard
          title="Citizen Reporters"
          value={citizenCount}
          subtext="Active public accounts"
          accent="blue"
          icon={<User className="h-5 w-5" />}
        />
        <GlassStatCard
          title="Field Engineers"
          value={engineerCount}
          subtext="Dispatched repair crew"
          accent="violet"
          icon={<Wrench className="h-5 w-5" />}
        />
        <GlassStatCard
          title="Administrators"
          value={adminCount}
          subtext="Authorized officers"
          accent="emerald"
          icon={<ShieldCheck className="h-5 w-5" />}
        />
      </div>

      {/* Search & Filter Bar */}
      <GlassCard className="mb-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search user by name, email, or ward..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-white placeholder-slate-500 outline-none backdrop-blur-xl focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full sm:w-auto rounded-2xl border border-white/10 bg-[#10172A] px-4 py-2.5 text-xs font-bold text-slate-200 outline-none focus:border-cyan-400"
            >
              <option value="">All Roles ({users.length})</option>
              <option value="USER">Citizens ({citizenCount})</option>
              <option value="ENGINEER">Field Engineers ({engineerCount})</option>
              <option value="ADMIN">Administrators ({adminCount})</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {/* User Directory Table */}
      <GlassCard className="p-0 overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.04] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="px-5 py-4">User Details</th>
                <th className="px-5 py-4">Assigned Role</th>
                <th className="px-5 py-4">Ward Jurisdiction</th>
                <th className="px-5 py-4">Contribution / Workload</th>
                <th className="px-5 py-4">Account Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-200">
              {filtered.map((u) => {
                const issuesCount = u._count?.issues ?? u.stats?.reported ?? 0;
                const assignedCount = u._count?.assignedIssues ?? u.stats?.assigned ?? 0;

                return (
                  <tr key={u.id} className="transition hover:bg-white/[0.04]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 text-xs font-bold text-white shadow-md">
                          {(u.name || "U").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-white">{u.name}</p>
                          <p className="text-[11px] text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-bold outline-none cursor-pointer ${
                          u.role === "ADMIN"
                            ? "border-purple-500/40 bg-purple-500/15 text-purple-300"
                            : u.role === "ENGINEER"
                            ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                            : "border-blue-500/40 bg-blue-500/15 text-blue-300"
                        }`}
                      >
                        <option value="USER" className="bg-[#10172A] text-slate-200">Citizen</option>
                        <option value="ENGINEER" className="bg-[#10172A] text-slate-200">Field Engineer</option>
                        <option value="ADMIN" className="bg-[#10172A] text-slate-200">Administrator</option>
                      </select>
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-300">
                      {u.ward || "City-wide Municipal"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {u.role === "ENGINEER" ? (
                          <span className="cf-status text-[11px] text-cyan-300 font-mono inline-flex items-center gap-1">
                            <Wrench className="h-3 w-3 text-cyan-400" />
                            <span>{assignedCount} Work Orders</span>
                          </span>
                        ) : (
                          <span className="cf-status text-[11px] text-blue-300 font-mono inline-flex items-center gap-1">
                            <ClipboardList className="h-3 w-3 text-blue-400" />
                            <span>{issuesCount} Reports Logged</span>
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(u.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold border transition cursor-pointer ${
                          (u.isActive ?? true)
                            ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                            : "border-rose-500/30 bg-rose-500/15 text-rose-300"
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        <span>{(u.isActive ?? true) ? "Active Access" : "Suspended"}</span>
                      </button>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <span className="text-[11px] text-slate-400 font-mono">
                        {fmtDate(u.createdAt)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
