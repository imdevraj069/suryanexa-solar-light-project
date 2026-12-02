"use client";

import {
  X,
  MapPin,
  ExternalLink,
  Calendar,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export function SiteDetailModal({ site, onClose, onOpenLightbox }) {
  if (!site) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl border border-slate-100 relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="px-3 py-1 rounded-full bg-[#07355e] text-white text-xs font-bold">
            {site.siteId}
          </span>
          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
            {site.project}
          </span>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
              site.verificationStatus === "Verified"
                ? "bg-emerald-100 text-emerald-800"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {site.verificationStatus === "Verified" ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <Clock className="w-3.5 h-3.5" />
            )}
            {site.verificationStatus}
          </span>
        </div>

        <h2 className="text-xl md:text-2xl font-extrabold text-slate-900">
          {site.village}
        </h2>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-slate-50 p-4 rounded-2xl border border-slate-200/70">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">
              GPS Coordinates
            </p>
            <p className="font-mono text-slate-700 font-semibold mt-0.5">
              {site.lat && site.lng
                ? `${site.lat.toFixed(6)}, ${site.lng.toFixed(6)}`
                : "Not Available"}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">
              Survey Timestamp
            </p>
            <p className="text-slate-700 font-medium mt-0.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {site.timestamp || "N/A"}
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs font-semibold text-slate-400 uppercase">
              Site Remarks
            </p>
            <p className="text-slate-700 mt-0.5">{site.remarks}</p>
          </div>
        </div>

        {site.gmapsLink && (
          <div className="mt-4">
            <a
              href={site.gmapsLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-sm"
            >
              <MapPin className="w-4 h-4" />
              Open in Google Maps
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {/* Photos */}
        <div className="mt-6">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">
            Geotagged Site Photographs ({site.images?.length || 0})
          </h3>
          {site.images && site.images.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {site.images.map((img, idx) => (
                <div
                  key={img.id || idx}
                  onClick={() => onOpenLightbox(site, idx)}
                  className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 cursor-pointer group relative"
                >
                  <img
                    src={img.thumbnailUrl}
                    alt={`${site.village} photo ${idx + 1}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 italic">
              No photographs attached for this site.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function ImageLightbox({ lightbox, onClose, onNavigate }) {
  if (!lightbox || !lightbox.site) return null;
  const { site, index } = lightbox;
  const images = site.images || [];
  const current = images[index];
  if (!current) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-5 right-5 z-20 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
      >
        <X className="w-6 h-6" />
      </button>

      {images.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNavigate(-1);
            }}
            className="absolute left-4 z-20 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNavigate(1);
            }}
            className="absolute right-4 z-20 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      <div
        className="max-w-4xl w-full flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={current.fullUrl}
          alt={site.village}
          className="max-h-[78vh] w-auto rounded-2xl shadow-2xl object-contain"
        />
        <div className="mt-4 text-center text-white">
          <p className="font-bold text-base">
            {site.siteId} — {site.village}
          </p>
          <p className="text-xs text-slate-300 mt-1">{site.remarks}</p>
        </div>
      </div>
    </div>
  );
}
