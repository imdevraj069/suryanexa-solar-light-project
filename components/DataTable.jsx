"use client";

import { Eye, MapPin, CheckCircle2, Clock } from "lucide-react";

export default function DataTable({ sites, activeSiteId, onSelectSite, onOpenDetails }) {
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
              <th className="py-3.5 px-4">Project</th>
              <th className="py-3.5 px-4">Village / Location</th>
              <th className="py-3.5 px-4">Coordinates</th>
              <th className="py-3.5 px-4">Remarks</th>
              <th className="py-3.5 px-4 text-center">Status</th>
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
                  <td className="py-3.5 px-4 font-bold text-[#07355e] whitespace-nowrap">
                    {site.siteId}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                      {site.project}
                    </span>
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
                  <td className="py-3.5 px-4 text-center whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        site.verificationStatus === "Verified"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}
                    >
                      {site.verificationStatus === "Verified" ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {site.verificationStatus}
                    </span>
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
