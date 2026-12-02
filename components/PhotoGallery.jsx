"use client";

import { Camera, MapPin } from "lucide-react";

export default function PhotoGallery({ sites, onOpenLightbox }) {
  // Group sites by village
  const grouped = sites.reduce((acc, site) => {
    if (!site.images || site.images.length === 0) return acc;
    const key = `${site.project} — ${site.village}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(site);
    return acc;
  }, {});

  const groupKeys = Object.keys(grouped);

  if (groupKeys.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
        <Camera className="w-10 h-10 mx-auto text-slate-300 mb-3" />
        <p className="font-semibold">No geotagged photographs match your current filter.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {groupKeys.map((groupTitle) => (
        <div
          key={groupTitle}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-500" />
              {groupTitle}
            </h3>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
              {grouped[groupTitle].length} Sites
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {grouped[groupTitle].map((site) =>
              site.images.map((img, idx) => (
                <div
                  key={`${site.siteId}-${idx}`}
                  onClick={() => onOpenLightbox(site, idx)}
                  className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 cursor-pointer shadow-sm"
                >
                  <img
                    src={img.thumbnailUrl}
                    alt={site.village}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white">
                    <p className="text-[11px] font-bold truncate">{site.siteId}</p>
                    <p className="text-[10px] text-slate-200 truncate">
                      {site.remarks}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
