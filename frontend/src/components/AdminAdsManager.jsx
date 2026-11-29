import { useCallback, useEffect, useState } from "react";
import api from "../api/client.js";
import { apiError, fmtDate } from "../utils.js";
import {
  Video,
  Plus,
  Edit3,
  Trash2,
  Power,
  ExternalLink,
  Calendar,
  Upload,
  CheckCircle2,
  AlertCircle,
  X,
  Film,
} from "lucide-react";

const EMPTY_FORM = {
  title: "",
  advertiserName: "",
  description: "",
  videoUrl: "",
  thumbnailUrl: "",
  destinationUrl: "",
  placement: "DASHBOARD",
  isActive: true,
  startsAt: "",
  endsAt: "",
};

function getAdLifecycleStatus(ad) {
  if (!ad.isActive) return { label: "Inactive", cls: "bg-slate-500/20 text-slate-300 border-slate-500/30" };
  const now = Date.now();
  if (ad.startsAt && new Date(ad.startsAt).getTime() > now) {
    return { label: "Scheduled", cls: "bg-sky-500/20 text-sky-300 border-sky-500/30" };
  }
  if (ad.endsAt && new Date(ad.endsAt).getTime() < now) {
    return { label: "Expired", cls: "bg-rose-500/20 text-rose-300 border-rose-500/30" };
  }
  return { label: "Active", cls: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" };
}

export default function AdminAdsManager({ onToast }) {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [uploadingThumb, setUploadingThumb] = useState(false);

  const notify = (msg, type = "success") => {
    if (onToast) onToast(msg, type);
  };

  const loadAds = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/ads");
      setAds(data.ads || []);
    } catch (err) {
      notify(apiError(err), "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAds();
  }, [loadAds]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (ad) => {
    setEditingId(ad.id);
    setForm({
      title: ad.title || "",
      advertiserName: ad.advertiserName || "",
      description: ad.description || "",
      videoUrl: ad.videoUrl || "",
      thumbnailUrl: ad.thumbnailUrl || "",
      destinationUrl: ad.destinationUrl || "",
      placement: ad.placement || "DASHBOARD",
      isActive: Boolean(ad.isActive),
      startsAt: ad.startsAt ? new Date(ad.startsAt).toISOString().slice(0, 10) : "",
      endsAt: ad.endsAt ? new Date(ad.endsAt).toISOString().slice(0, 10) : "",
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleThumbUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    setFormError("");
    try {
      const fd = new FormData();
      fd.append("thumbnail", file, file.name);
      const { data } = await api.post("/ads/upload-thumbnail", fd);
      setForm((prev) => ({ ...prev, thumbnailUrl: data.thumbnailUrl }));
      notify("Thumbnail uploaded");
    } catch (err) {
      setFormError(apiError(err));
    } finally {
      setUploadingThumb(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    setBusy(true);
    try {
      const payload = {
        ...form,
        startsAt: form.startsAt || null,
        endsAt: form.endsAt || null,
        thumbnailUrl: form.thumbnailUrl || null,
        destinationUrl: form.destinationUrl || null,
      };
      if (editingId) {
        await api.put(`/ads/${editingId}`, payload);
        notify("Advertisement updated");
      } else {
        await api.post("/ads", payload);
        notify("Advertisement created");
      }
      setModalOpen(false);
      await loadAds();
    } catch (err) {
      setFormError(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async (ad) => {
    try {
      await api.patch(`/ads/${ad.id}/toggle`);
      notify(ad.isActive ? "Advertisement deactivated" : "Advertisement activated");
      await loadAds();
    } catch (err) {
      notify(apiError(err), "error");
    }
  };

  const handleDelete = async (ad) => {
    if (!window.confirm(`Delete advertisement "${ad.title}"?`)) return;
    try {
      await api.delete(`/ads/${ad.id}`);
      notify("Advertisement deleted");
      await loadAds();
    } catch (err) {
      notify(apiError(err), "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-amber-400/20 bg-[#1C2942]/80 p-5 backdrop-blur-xl shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <Film className="h-5 w-5 text-[#D4A843]" />
            <h2 className="text-lg font-black text-[#F8FAFC]">Citizen Video Advertisements</h2>
          </div>
          <p className="mt-1 text-xs text-slate-300">
            Manage sponsored 16:9 video cards shown exclusively on Citizen dashboards. Admin, Engineer, and Auth pages never show ads.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#D4A843] to-[#F2D28A] px-4 py-2.5 text-xs font-extrabold text-[#0B1120] shadow-lg shadow-amber-500/20 transition hover:brightness-105 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Advertisement</span>
        </button>
      </div>

      {/* Ads List */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 rounded-3xl border border-white/10 bg-[#1C2942]/60 animate-pulse" />
          ))}
        </div>
      ) : ads.length === 0 ? (
        <div className="rounded-3xl border border-amber-400/20 bg-[#1C2942]/70 p-12 text-center backdrop-blur-xl">
          <Video className="mx-auto h-10 w-10 text-[#D4A843]/80" />
          <h3 className="mt-3 text-base font-bold text-[#F8FAFC]">No Advertisements Created Yet</h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-300">
            Create an active YouTube, Vimeo, or approved HTTPS MP4 video card to display civic partner spotlights on Citizen dashboards.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#D4A843]/40 bg-[#D4A843]/15 px-4 py-2 text-xs font-bold text-[#F2D28A] hover:bg-[#D4A843]/25 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Create First Advertisement
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ads.map((ad) => {
            const status = getAdLifecycleStatus(ad);
            return (
              <div
                key={ad.id}
                className="flex flex-col justify-between overflow-hidden rounded-3xl border border-amber-400/20 bg-[#1C2942]/80 p-4 backdrop-blur-xl shadow-xl"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${status.cls}`}>
                      {status.label}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-slate-300">
                      {ad.provider || "video"} · {ad.placement}
                    </span>
                  </div>

                  {/* Thumbnail preview */}
                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0B1120]">
                    {ad.thumbnailUrl ? (
                      <img src={ad.thumbnailUrl} alt={ad.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                        <Video className="mr-1.5 h-4 w-4 text-[#D4A843]" /> {ad.provider?.toUpperCase()} Video
                      </div>
                    )}
                  </div>

                  <h4 className="mt-3 text-sm font-bold text-[#F8FAFC] line-clamp-1">{ad.title}</h4>
                  <p className="text-[11px] font-semibold text-[#F2D28A]">{ad.advertiserName}</p>
                  <p className="mt-1 text-xs text-slate-300 line-clamp-2">{ad.description}</p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                    {(ad.startsAt || ad.endsAt) && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-[#D4A843]" />
                        {ad.startsAt ? fmtDate(ad.startsAt) : "Now"} → {ad.endsAt ? fmtDate(ad.endsAt) : "Ongoing"}
                      </span>
                    )}
                    {ad.destinationUrl && (
                      <a
                        href={ad.destinationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#F2D28A] hover:underline"
                      >
                        Link <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => handleToggle(ad)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                      ad.isActive
                        ? "border-amber-400/40 bg-amber-500/15 text-[#F2D28A] hover:bg-amber-500/25"
                        : "border-emerald-400/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                    }`}
                  >
                    <Power className="h-3.5 w-3.5" />
                    {ad.isActive ? "Deactivate" : "Activate"}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(ad)}
                      className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-200 hover:border-[#D4A843]/50 hover:text-[#F2D28A] cursor-pointer"
                      title="Edit advertisement"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(ad)}
                      className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                      title="Delete advertisement"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="w-full max-w-xl rounded-3xl border border-amber-400/25 bg-[#111C35] p-6 text-[#F8FAFC] shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-black text-[#F2D28A]">
                {editingId ? "Edit Advertisement" : "Create Citizen Advertisement"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              {formError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">Title *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Solar Rooftop Subsidy Program"
                    className="w-full rounded-xl border border-white/15 bg-[#0B1120] px-3 py-2 text-xs text-white outline-none focus:border-[#D4A843]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">Advertiser Name</label>
                  <input
                    value={form.advertiserName}
                    onChange={(e) => setForm({ ...form, advertiserName: e.target.value })}
                    placeholder="e.g. BESCOM Clean Energy"
                    className="w-full rounded-xl border border-white/15 bg-[#0B1120] px-3 py-2 text-xs text-white outline-none focus:border-[#D4A843]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Short Description *</label>
                <textarea
                  required
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Concise message shown below the 16:9 video card"
                  className="w-full rounded-xl border border-white/15 bg-[#0B1120] px-3 py-2 text-xs text-white outline-none focus:border-[#D4A843]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Video URL * (YouTube, Vimeo, or approved HTTPS .mp4)
                </label>
                <input
                  required
                  type="url"
                  value={form.videoUrl}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=... or https://vimeo.com/..."
                  className="w-full rounded-xl border border-white/15 bg-[#0B1120] px-3 py-2 text-xs text-white outline-none focus:border-[#D4A843]"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  HTML embed snippets are blocked. YouTube embeds automatically use privacy-enhanced youtube-nocookie.com.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">Destination Link (optional)</label>
                  <input
                    type="url"
                    value={form.destinationUrl}
                    onChange={(e) => setForm({ ...form, destinationUrl: e.target.value })}
                    placeholder="https://partner.example.org"
                    className="w-full rounded-xl border border-white/15 bg-[#0B1120] px-3 py-2 text-xs text-white outline-none focus:border-[#D4A843]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">Placement</label>
                  <select
                    value={form.placement}
                    onChange={(e) => setForm({ ...form, placement: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-[#0B1120] px-3 py-2 text-xs text-white outline-none focus:border-[#D4A843]"
                  >
                    <option value="DASHBOARD">Citizen Home Dashboard</option>
                    <option value="SIDEBAR">Citizen Sidebar Card</option>
                    <option value="FEED">Citizen Issues Feed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Thumbnail URL or Upload (optional)</label>
                <div className="flex gap-2">
                  <input
                    value={form.thumbnailUrl}
                    onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                    placeholder="Auto-detected for YouTube, or upload/paste image URL"
                    className="flex-1 rounded-xl border border-white/15 bg-[#0B1120] px-3 py-2 text-xs text-white outline-none focus:border-[#D4A843]"
                  />
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4A843]/40 bg-[#D4A843]/15 px-3 py-2 text-xs font-bold text-[#F2D28A] hover:bg-[#D4A843]/25 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingThumb ? "Uploading..." : "Upload"}</span>
                    <input type="file" accept="image/*" onChange={handleThumbUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">Start Date (optional)</label>
                  <input
                    type="date"
                    value={form.startsAt}
                    onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-[#0B1120] px-3 py-2 text-xs text-white outline-none focus:border-[#D4A843]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">End Date (optional)</label>
                  <input
                    type="date"
                    value={form.endsAt}
                    onChange={(e) => setForm({ ...form, endsAt: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-[#0B1120] px-3 py-2 text-xs text-white outline-none focus:border-[#D4A843]"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                      className="h-4 w-4 rounded accent-[#D4A843]"
                    />
                    <span>Active on Citizen Dashboard</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D4A843] to-[#F2D28A] px-5 py-2 text-xs font-extrabold text-[#0B1120] shadow-md cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{busy ? "Saving..." : editingId ? "Save Changes" : "Publish Advertisement"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
