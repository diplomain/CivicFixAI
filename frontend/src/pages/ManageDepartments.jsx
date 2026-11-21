import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Plus,
  Save,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  UserCheck,
  ShieldAlert,
  Search,
  Filter,
  ArrowRight,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";
import api from "../api/client.js";
import { DEPARTMENT_MAPPING } from "../utils.js";
import { GlassCard, GlassStatCard, GlassInput, GlassBadge, GlassButton, GlassModal } from "../components/glass";

const DEFAULT_DEPARTMENTS = [
  {
    id: "PWD",
    name: "Public Works Department (Roads)",
    category: "ROAD",
    officerName: "Er. Ramesh Narayan",
    email: "pwd.roads@civicfix.gov.in",
    phone: "080-22975510",
    slaDays: 7,
    activeIssues: 14,
    resolvedRate: "94.2%",
    status: "Active",
  },
  {
    id: "Lighting",
    name: "Electrical & Streetlight Division",
    category: "STREET_LIGHT",
    officerName: "Er. Sunita Rao",
    email: "lighting@civicfix.gov.in",
    phone: "080-22975520",
    slaDays: 3,
    activeIssues: 8,
    resolvedRate: "97.8%",
    status: "Active",
  },
  {
    id: "BWSSB",
    name: "Water Supply & Sewerage Board (BWSSB)",
    category: "WATER",
    officerName: "Er. V. Venkatesh",
    email: "bwssb.ops@civicfix.gov.in",
    phone: "080-22238888",
    slaDays: 4,
    activeIssues: 19,
    resolvedRate: "91.5%",
    status: "Active",
  },
  {
    id: "Sanitation",
    name: "Sanitation & Solid Waste Management",
    category: "SANITATION",
    officerName: "Er. Deepa Hegde",
    email: "swm@civicfix.gov.in",
    phone: "080-22660000",
    slaDays: 2,
    activeIssues: 11,
    resolvedRate: "96.0%",
    status: "Active",
  },
  {
    id: "BESCOM",
    name: "Electricity Supply Corporation (BESCOM)",
    category: "ELECTRICITY",
    officerName: "Er. Kiran Kumar",
    email: "bescom.nodal@civicfix.gov.in",
    phone: "1912",
    slaDays: 2,
    activeIssues: 6,
    resolvedRate: "98.1%",
    status: "Active",
  },
  {
    id: "Horticulture",
    name: "Parks & Urban Forestry Division",
    category: "PARK",
    officerName: "Smt. Shailaja M.",
    email: "parks@civicfix.gov.in",
    phone: "080-22975530",
    slaDays: 10,
    activeIssues: 4,
    resolvedRate: "89.0%",
    status: "Active",
  },
];

export default function ManageDepartments() {
  const [departments, setDepartments] = useState(DEFAULT_DEPARTMENTS);
  const [search, setSearch] = useState("");
  const [editingDept, setEditingDept] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [toast, setToast] = useState(null);

  const [newDept, setNewDept] = useState({
    name: "",
    category: "ROAD",
    officerName: "",
    email: "",
    phone: "",
    slaDays: 5,
  });

  const handleSaveEdit = (deptId) => {
    setDepartments((prev) =>
      prev.map((d) => (d.id === deptId ? { ...d, ...editingDept } : d))
    );
    setEditingDept(null);
    setToast("Department settings updated successfully!");
    setTimeout(() => setToast(null), 3500);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newDept.name || !newDept.officerName) return;

    const created = {
      ...newDept,
      id: newDept.name.replace(/[^a-zA-Z]/g, "").slice(0, 8).toUpperCase(),
      activeIssues: 0,
      resolvedRate: "100%",
      status: "Active",
    };

    setDepartments([created, ...departments]);
    setShowAddModal(false);
    setNewDept({ name: "", category: "ROAD", officerName: "", email: "", phone: "", slaDays: 5 });
    setToast("New department registered to municipal roster!");
    setTimeout(() => setToast(null), 3500);
  };

  const filtered = departments.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.officerName.toLowerCase().includes(search.toLowerCase()) ||
      d.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 max-w-7xl mx-auto text-slate-100">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-3.5 py-1 text-xs font-bold text-purple-300 backdrop-blur-md">
            <Building2 className="h-4 w-4" /> Municipal Department Roster & SLAs
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-black tracking-tight text-white">
            Manage Municipal Departments
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Configure department contacts, nodal officers, service level agreements (SLAs), and operational performance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin"
            className="cf-button-secondary text-xs flex items-center gap-1.5"
          >
            <span>Command Center</span>
            <span>→</span>
          </Link>
          <GlassButton
            onClick={() => setShowAddModal(true)}
            icon={<Plus className="h-4 w-4" />}
            size="md"
          >
            Add Department
          </GlassButton>
        </div>
      </div>

      {toast && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/15 p-4 text-xs font-bold text-emerald-300 backdrop-blur-xl animate-in fade-in">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* KPI Stats Strip */}
      <div className="mb-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <GlassStatCard
          title="Active Departments"
          value={departments.length}
          subtext="Municipal divisions"
          accent="purple"
          icon={<Building2 className="h-5 w-5" />}
        />
        <GlassStatCard
          title="Avg Target SLA"
          value="4.5 Days"
          subtext="Statutory turnaround"
          accent="cyan"
          icon={<Clock className="h-5 w-5" />}
        />
        <GlassStatCard
          title="Nodal Officers"
          value={departments.length}
          subtext="Authorized divisional heads"
          accent="blue"
          icon={<UserCheck className="h-5 w-5" />}
        />
        <GlassStatCard
          title="Overall SLA Score"
          value="95.2%"
          subtext="On-time repair performance"
          accent="emerald"
          icon={<TrendingUp className="h-5 w-5" />}
        />
      </div>

      {/* Search Bar */}
      <GlassCard className="mb-6">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search department by name, nodal officer, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-white placeholder-slate-500 outline-none backdrop-blur-xl focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20"
          />
        </div>
      </GlassCard>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((dept) => {
          const isEditing = editingDept?.id === dept.id;

          return (
            <GlassCard key={dept.id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <GlassBadge variant="cyan" size="sm">
                    {dept.slaDays} Days SLA
                  </GlassBadge>
                </div>

                <h3 className="text-base font-bold text-white tracking-tight">{dept.name}</h3>
                <p className="text-xs text-cyan-400 font-semibold mt-0.5">
                  Category: {dept.category}
                </p>

                <div className="mt-4 space-y-2 text-xs border-t border-white/5 pt-3 text-slate-300">
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                    <span>Officer: <b className="text-white">{dept.officerName}</b></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    <span className="font-mono text-[11px] text-slate-300 truncate">{dept.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    <span className="font-mono text-[11px] text-slate-300">{dept.phone}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  Compliance: <b className="text-emerald-400">{dept.resolvedRate}</b>
                </span>
                <span className="cf-status text-[10px] text-purple-300 inline-flex items-center gap-1">
                  <Zap className="h-3 w-3 text-cyan-300" />
                  <span>{dept.activeIssues} Active Tasks</span>
                </span>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Add Department Modal */}
      <GlassModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Register New Municipal Department"
        subtitle="Establish an official municipal operational division with automated SLA tracking"
        footer={
          <>
            <GlassButton
              variant="secondary"
              onClick={() => setShowAddModal(false)}
            >
              Cancel
            </GlassButton>
            <GlassButton
              variant="primary"
              onClick={handleCreate}
              icon={<Save className="h-4 w-4" />}
            >
              Save Department
            </GlassButton>
          </>
        }
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Department Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Stormwater Drainage & Flood Control Division"
              value={newDept.name}
              onChange={(e) => setNewDept({ ...newDept, name: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Primary Category
              </label>
              <select
                value={newDept.category}
                onChange={(e) => setNewDept({ ...newDept, category: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-[#10172A] px-3.5 py-2.5 text-xs text-white outline-none focus:border-cyan-400"
              >
                <option value="ROAD">Road & Pavement</option>
                <option value="STREET_LIGHT">Street Light</option>
                <option value="WATER">Water Supply & Drainage</option>
                <option value="SANITATION">Sanitation & Garbage</option>
                <option value="ELECTRICITY">Electricity & Power</option>
                <option value="PARK">Parks & Horticulture</option>
                <option value="GAS">Gas & Pipeline</option>
                <option value="OTHER">General Hazards</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Statutory SLA (Days)
              </label>
              <input
                type="number"
                min="1"
                max="30"
                value={newDept.slaDays}
                onChange={(e) => setNewDept({ ...newDept, slaDays: parseInt(e.target.value) || 5 })}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-white outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Designated Nodal Officer
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Er. Rajeshwar Rao"
              value={newDept.officerName}
              onChange={(e) => setNewDept({ ...newDept, officerName: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Official Email
              </label>
              <input
                type="email"
                required
                placeholder="dept@civicfix.gov.in"
                value={newDept.email}
                onChange={(e) => setNewDept({ ...newDept, email: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Dispatch Phone / Hotline
              </label>
              <input
                type="text"
                required
                placeholder="080-XXXXXXXX"
                value={newDept.phone}
                onChange={(e) => setNewDept({ ...newDept, phone: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
              />
            </div>
          </div>
        </form>
      </GlassModal>
    </div>
  );
}
