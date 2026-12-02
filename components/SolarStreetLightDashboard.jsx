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
} from "lucide-react";
import DashboardKPIs from "./DashboardKPIs";
import DataTable from "./DataTable";
import PhotoGallery from "./PhotoGallery";
import { SiteDetailModal, ImageLightbox } from "./Modals";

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
  const [loading, setLoading] = useState(true);
  const [lastSynced, setLastSynced] = useState(null);
  const [selectedProject, setSelectedProject] = useState("All");
  const [selectedVillage, setSelectedVillage] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "gallery"

  const [activeSite, setActiveSite] = useState(null);
  const [detailSite, setDetailSite] = useState(null);
  const [lightbox, setLightbox] = useState(null);

  const fetchSurveys = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/surveys", { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.sites)) {
        setSites(data.sites);
        setLastSynced(data.lastSynced);
      }
    } catch (err) {
      console.error("Failed to load surveys:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSurveys();
  }, [fetchSurveys]);

  // Unique villages for selected project
  const villages = useMemo(() => {
    const projectSites =
      selectedProject === "All"
        ? sites
        : sites.filter((s) => s.project === selectedProject);
    return ["All", ...Array.from(new Set(projectSites.map((s) => s.village)))];
  }, [sites, selectedProject]);

  // Reset village filter when project changes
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
  }, [sites, selectedProject, selectedVillage, searchTerm]);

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

          <div className="flex items-center gap-3">
            {lastSynced && (
              <span className="text-[11px] text-slate-300 hidden md:inline">
                Synced: {new Date(lastSynced).toLocaleTimeString()}
              </span>
            )}
            <button
              onClick={fetchSurveys}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#f3bc1c] hover:bg-amber-400 text-[#07355e] text-xs font-extrabold transition shadow-sm disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              />
              {loading ? "Syncing..." : "Sync Sheet"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Project Switcher & View Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          {/* Project Tabs */}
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

          {/* View Mode Tabs */}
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

        {/* Search & Village Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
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

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedVillage}
              onChange={(e) => setSelectedVillage(e.target.value)}
              className="w-full sm:w-64 px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            >
              {villages.map((v) => (
                <option key={v} value={v}>
                  {v === "All" ? "All Villages" : v}
                </option>
              ))}
            </select>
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
              onSelectSite={setActiveSite}
              onOpenDetails={setDetailSite}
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
