"use client";

import { Eye, MapPin, AlertTriangle } from "lucide-react";

const LIFECYCLE_OPTIONS = [
  "Surveyed",
  "Material Dispatched",
  "Installed",
  "Commissioned",
];

const ISSUE_OPTIONS = [
  "None",
  "Needs Re-survey",
  "Shade / Tree Obstruction",
  "Access Blocked",
];

export default function DataTable({
  sites,
  activeSiteId,
  isAdmin,
  onSelectSite,
  onOpenDetails,
  onUpdateSite,
}) {
  if (sites.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
        No surveyed sites match your current search or filters.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-3.5 px-4">Site ID</th>
              <th className="py-3.5 px-4">Village / Location</th>
              <th className="py-3.5 px-4">Coordinates</th>
              <th className="py-3.5 px-4">Remarks</th>
              <th className="py-3.5 px-4">Lifecycle Status</th>
              <th className="py-3.5 px-4">Issue Flag</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sites.map((site) => {
              const isSelected = site.id === activeSiteId;
              return (
                <tr
                  key={site.id}
                  onClick={() => onSelectSite(site)}
                  className={`cursor-pointer transition ${
                    isSelected ? "bg-amber-50/70" : "hover:bg-slate-50"
                  }`}
                >
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="font-bold text-[#07355e]">{site.siteId}</div>
                    {site.duplicateDistanceMeters !== null && (
                      <span
                        title={`Another pin is within ${site.duplicateDistanceMeters}m`}
                        className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700"
                      >
                        <AlertTriangle className="w-3 h-3" />
                        Dup ({site.duplicateDistanceMeters}m)
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-800 max-w-xs truncate">
                    {site.village}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-500 whitespace-nowrap">
                    {site.lat && site.lng
                      ? `${site.lat.toFixed(5)}, ${site.lng.toFixed(5)}`
                      : "N/A"}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                    {site.remarks}
                  </td>
                  <td
                    className="py-3.5 px-4 whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {isAdmin ? (
                      <select
                        value={site.lifecycleStatus}
                        onChange={(e) =>
                          onUpdateSite(site.siteId, {
                            lifecycleStatus: e.target.value,
                          })
                        }
                        className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                      >
                        {LIFECYCLE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                        {site.lifecycleStatus}
                      </span>
                    )}
                  </td>
                  <td
                    className="py-3.5 px-4 whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {isAdmin ? (
                      <select
                        value={site.issueFlag}
                        onChange={(e) =>
                          onUpdateSite(site.siteId, {
                            issueFlag: e.target.value,
                          })
                        }
                        className={`px-2.5 py-1 rounded-lg border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500/30 ${
                          site.issueFlag !== "None"
                            ? "bg-rose-50 border-rose-200 text-rose-700"
                            : "bg-white border-slate-200 text-slate-600"
                        }`}
                      >
                        {ISSUE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : site.issueFlag !== "None" ? (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">
                        {site.issueFlag}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td
                    className="py-3.5 px-4 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => onOpenDetails(site)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#07355e] hover:bg-slate-100 transition"
                        title="View Site Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {site.gmapsLink && (
                        <a
                          href={site.gmapsLink}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                          title="Open in Google Maps"
                        >
                          <MapPin className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
