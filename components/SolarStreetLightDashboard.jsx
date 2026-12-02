"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Sun,
  RefreshCw,
  Search,
  Map as MapIcon,
  Images,
  Filter,
  Lock,
  LogOut,
  Download,
  AlertTriangle,
  Target,
} from "lucide-react";
import DashboardKPIs from "./DashboardKPIs";
import DataTable from "./DataTable";
import PhotoGallery from "./PhotoGallery";
import {
  AdminLoginModal,
  SiteDetailModal,
  ImageLightbox,
} from "./Modals";

const SurveyMap = dynamic(() => import("./SurveyMap"), {
  ssr: false,
  loading: () => (
    <div className="grid h-[460px] place-items-center rounded-2xl bg-slate-100 text-sm text-slate-500 border border-slate-200">
      Loading interactive map…
    </div>
  ),
});

export default function SolarStreetLightDashboard() {
  const [sites, setSites] = useState([]);
  const [targets, setTargets] = useState({});
  const [loading, setLoading] = useState(true);
  const [lastSynced, setLastSynced] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const [selectedProject, setSelectedProject] = useState("All");
  const [selectedVillage, setSelectedVillage] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [onlyDuplicates, setOnlyDuplicates] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const [activeSite, setActiveSite] = useState(null);
  const [detailSite, setDetailSite] = useState(null);
  const [lightbox, setLightbox] = useState(null);

  const checkAdminSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      setIsAdmin(Boolean(data.isAdmin));
    } catch {
      setIsAdmin(false);
    }
  }, []);

  const fetchSurveys = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/surveys", { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.sites)) {
        setSites(data.sites);
        setTargets(data.targets || {});
        setLastSynced(data.lastSynced);
      }
    } catch (err) {
      console.error("Failed to load surveys:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAdminSession();
    fetchSurveys();
  }, [checkAdminSession, fetchSurveys]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setIsAdmin(false);
  };

  const handleUpdateSite = async (siteId, patch) => {
    // Optimistic update
    setSites((prev) =>
      prev.map((s) => (s.siteId === siteId ? { ...s, ...patch } : s))
    );
    try {
      await fetch("/api/admin/sites", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId, ...patch }),
      });
    } catch (err) {
      console.error("Failed to update site:", err);
    }
  };

  const handleUpdateTarget = async (village, targetVal) => {
    const num = Math.max(0, Number(targetVal) || 0);
    setTargets((prev) => ({ ...prev, [village]: num }));
    try {
      await fetch("/api/admin/targets", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ village, target: num }),
      });
    } catch (err) {
      console.error("Failed to update target:", err);
    }
  };

  const villages = useMemo(() => {
    const projectSites =
      selectedProject === "All"
        ? sites
        : sites.filter((s) => s.project === selectedProject);
    return ["All", ...Array.from(new Set(projectSites.map((s) => s.village)))];
  }, [sites, selectedProject]);

  useEffect(() => {
    setSelectedVillage("All");
  }, [selectedProject]);

  const filteredSites = useMemo(() => {
    return sites.filter((site) => {
      if (selectedProject !== "All" && site.project !== selectedProject) {
        return false;
      }
      if (selectedVillage !== "All" && site.village !== selectedVillage) {
        return false;
      }
      if (onlyDuplicates && site.duplicateDistanceMeters === null) {
        return false;
      }
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return (
          site.siteId.toLowerCase().includes(q) ||
          site.village.toLowerCase().includes(q) ||
          site.remarks.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [sites, selectedProject, selectedVillage, onlyDuplicates, searchTerm]);

  // Village Progress Stats
  const villageStats = useMemo(() => {
    const map = {};
    filteredSites.forEach((s) => {
      if (!map[s.village]) {
        map[s.village] = { village: s.village, surveyed: 0, installed: 0 };
      }
      map[s.village].surveyed += 1;
      if (
        s.lifecycleStatus === "Installed" ||
        s.lifecycleStatus === "Commissioned"
      ) {
        map[s.village].installed += 1;
      }
    });
    return Object.values(map);
  }, [filteredSites]);

  const handleExportCSV = () => {
    const headers = [
      "Site ID",
      "Project",
      "Village",
      "Latitude",
      "Longitude",
      "Lifecycle Status",
      "Issue Flag",
      "Remarks",
      "Photo URLs",
    ];
    const rows = filteredSites.map((s) => [
      s.siteId,
      s.project,
      `"${(s.village || "").replace(/"/g, '""')}"`,
      s.lat ?? "",
      s.lng ?? "",
      s.lifecycleStatus,
      s.issueFlag,
      `"${(s.remarks || "").replace(/"/g, '""')}"`,
      `"${(s.images || []).map((i) => i.driveUrl).join(" | ")}"`,
    ]);

    const csvContent =
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `suryasangam-solar-sites-${selectedProject.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleOpenLightbox = useCallback((site, index = 0) => {
    setLightbox({ site, index });
  }, []);

  const handleNavigateLightbox = useCallback((dir) => {
    setLightbox((curr) => {
      if (!curr || !curr.site?.images?.length) return curr;
      const len = curr.site.images.length;
      return { ...curr, index: (curr.index + dir + len) % len };
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navbar */}
      <header className="bg-[#07355e] text-white border-b border-[#0a4a7f] sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#f3bc1c] text-[#07355e] flex items-center justify-center shadow-sm shrink-0">
              <Sun className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight">
                Surya Sangam – Solar Street Light Dashboard
              </h1>
              <p className="text-xs text-slate-300">
                Live Field Survey Monitoring · Aurangabad &amp; Prayagraj
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {lastSynced && (
              <span className="text-[11px] text-slate-300 hidden lg:inline">
                Synced: {new Date(lastSynced).toLocaleTimeString()}
              </span>
            )}
            <button
              onClick={fetchSurveys}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#f3bc1c] hover:bg-amber-400 text-[#07355e] text-xs font-extrabold transition shadow-sm disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              />
              {loading ? "Syncing..." : "Sync Sheet"}
            </button>

            {isAdmin ? (
              <>
                <button
                  onClick={handleExportCSV}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Admin Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => setLoginModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition"
              >
                <Lock className="w-3.5 h-3.5" />
                Admin Login
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Project Switcher & View Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            {["All", "Aurangabad", "Prayagraj"].map((proj) => (
              <button
                key={proj}
                onClick={() => setSelectedProject(proj)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                  selectedProject === proj
                    ? "bg-[#07355e] text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {proj === "All" ? "All Projects" : `${proj} Project`}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl self-start md:self-auto">
            <button
              onClick={() => setActiveTab("overview")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === "overview"
                  ? "bg-white text-[#07355e] shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              Map &amp; Sites
            </button>
            <button
              onClick={() => setActiveTab("gallery")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === "gallery"
                  ? "bg-white text-[#07355e] shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Images className="w-3.5 h-3.5" />
              Photo Gallery
            </button>
          </div>
        </div>

        {/* KPIs */}
        <DashboardKPIs sites={filteredSites} />

        {/* Village Progress Cards */}
        {villageStats.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
              <Target className="w-4 h-4 text-amber-500" />
              Village-Level Survey &amp; Installation Progress
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {villageStats.map((v) => {
                const target = targets[v.village] || 0;
                const pct =
                  target > 0
                    ? Math.min(100, Math.round((v.surveyed / target) * 100))
                    : 100;
                return (
                  <div
                    key={v.village}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-xs text-slate-800 line-clamp-1">
                        {v.village}
                      </p>
                      {isAdmin && (
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="text-[10px] text-slate-500">
                            Target:
                          </span>
                          <input
                            type="number"
                            min="0"
                            value={target}
                            onChange={(e) =>
                              handleUpdateTarget(v.village, e.target.value)
                            }
                            className="w-14 px-1.5 py-0.5 text-xs rounded border border-slate-300 bg-white text-center font-bold"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-600">
                      <span>
                        Surveyed: <strong>{v.surveyed}</strong>
                        {target > 0 ? ` / ${target}` : ""}
                      </span>
                      <span>
                        Installed: <strong>{v.installed}</strong>
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Search & Village Filter Bar */}
        <div className="flex flex-col md:flex-row items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by Site ID, village, or remarks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => setOnlyDuplicates((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                onlyDuplicates
                  ? "bg-rose-50 border-rose-300 text-rose-700"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Duplicates Only
            </button>

            <div className="flex items-center gap-2 flex-1 sm:flex-initial">
              <Filter className="w-4 h-4 text-slate-400 shrink-0" />
              <select
                value={selectedVillage}
                onChange={(e) => setSelectedVillage(e.target.value)}
                className="w-full sm:w-60 px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              >
                {villages.map((v) => (
                  <option key={v} value={v}>
                    {v === "All" ? "All Villages" : v}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Main View */}
        {activeTab === "overview" ? (
          <div className="space-y-6">
            <SurveyMap
              sites={filteredSites}
              activeSite={activeSite}
              onSelectSite={setActiveSite}
              onOpenDetails={setDetailSite}
              onClearSelection={() => setActiveSite(null)}
            />
            <DataTable
              sites={filteredSites}
              activeSiteId={activeSite?.id}
              isAdmin={isAdmin}
              onSelectSite={setActiveSite}
              onOpenDetails={setDetailSite}
              onUpdateSite={handleUpdateSite}
            />
          </div>
        ) : (
          <PhotoGallery
            sites={filteredSites}
            onOpenLightbox={handleOpenLightbox}
          />
        )}
      </main>

      {/* Modals */}
      <AdminLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={() => setIsAdmin(true)}
      />
      <SiteDetailModal
        site={detailSite}
        onClose={() => setDetailSite(null)}
        onOpenLightbox={handleOpenLightbox}
      />
      <ImageLightbox
        lightbox={lightbox}
        onClose={() => setLightbox(null)}
        onNavigate={handleNavigateLightbox}
      />
    </div>
  );
}
