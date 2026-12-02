"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const DEFAULT_CENTER = [20.514, 75.8];

const STATUS_COLORS = {
  Surveyed: "#f59e0b",
  "Material Dispatched": "#2563eb",
  Installed: "#10b981",
  Commissioned: "#047857",
};

export default function SurveyMap({
  sites,
  activeSite,
  onSelectSite,
  onOpenDetails,
  onClearSelection,
}) {
  const elementRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef({});
  const suppressPopupCloseRef = useRef(false);

  useEffect(() => {
    if (!elementRef.current || mapRef.current) return;

    const streets = L.tileLayer(
      "https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}",
      {
        maxZoom: 20,
        subdomains: ["mt0", "mt1", "mt2", "mt3"],
        attribution: "© Google Maps",
      }
    );
    const satellite = L.tileLayer(
      "https://{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}",
      {
        maxZoom: 20,
        subdomains: ["mt0", "mt1", "mt2", "mt3"],
        attribution: "© Google Maps",
      }
    );
    const terrain = L.tileLayer(
      "https://{s}.google.com/vt/lyrs=p&x={x}&y={y}&z={z}",
      {
        maxZoom: 20,
        subdomains: ["mt0", "mt1", "mt2", "mt3"],
        attribution: "© Google Maps",
      }
    );

    const leafletMap = L.map(elementRef.current, {
      layers: [streets],
    }).setView(DEFAULT_CENTER, 10);

    L.control
      .layers({
        "Google Streets": streets,
        "Google Satellite": satellite,
        "Google Terrain": terrain,
      })
      .addTo(leafletMap);

    leafletMap.on("popupclose", () => {
      if (!suppressPopupCloseRef.current) onClearSelection();
    });

    mapRef.current = leafletMap;

    return () => {
      leafletMap.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, [onClearSelection]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    const validSites = sites.filter((s) => s.lat !== null && s.lng !== null);

    validSites.forEach((site) => {
      const pinColor = STATUS_COLORS[site.lifecycleStatus] || "#f59e0b";
      const pinIcon = L.divIcon({
        className: "custom-solar-pin",
        html: `<div style="width:24px;height:24px;border-radius:50% 50% 50% 0;background:${pinColor};border:3px solid #07355e;transform:rotate(-45deg);box-shadow:0 4px 10px rgba(0,0,0,0.3);" title="${site.lifecycleStatus}"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 24],
        popupAnchor: [0, -24],
      });

      const thumb = site.images?.[0]?.thumbnailUrl;
      const popup = document.createElement("div");
      popup.className = "min-w-[260px] p-1 text-left";
      popup.innerHTML = `
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#07355e] text-white">${site.siteId}</span>
          <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">${site.lifecycleStatus}</span>
        </div>
        <b class="block text-sm text-slate-900 mb-1">${site.village}</b>
        ${
          thumb
            ? `<img src="${thumb}" alt="${site.village}" class="w-full h-32 object-cover rounded-lg mb-2 border border-slate-200" />`
            : ""
        }
        <p class="text-xs text-slate-600 mb-2 line-clamp-2">${site.remarks}</p>
        <div class="flex gap-1.5">
          <button data-action="details" class="flex-1 rounded-lg bg-[#07355e] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#0a4a7f]">Details</button>
          <a href="${site.gmapsLink}" target="_blank" rel="noreferrer" class="flex-1 text-center rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700">Maps</a>
        </div>
      `;

      popup
        .querySelector('[data-action="details"]')
        .addEventListener("click", () => onOpenDetails(site));

      const marker = L.marker([site.lat, site.lng], { icon: pinIcon })
        .bindPopup(popup, {
          minWidth: 270,
          maxWidth: 320,
          autoPan: true,
        })
        .addTo(map);

      marker.on("click", () => {
        suppressPopupCloseRef.current = true;
        map.setView([site.lat, site.lng], 14, { animate: true });
        onSelectSite(site);
        setTimeout(() => {
          suppressPopupCloseRef.current = false;
        }, 100);
      });

      markersRef.current[site.id] = marker;
    });

    if (validSites.length > 0) {
      const group = L.featureGroup(Object.values(markersRef.current));
      map.fitBounds(group.getBounds().pad(0.12));
    }
  }, [sites, onOpenDetails, onSelectSite]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !activeSite) return;
    const marker = markersRef.current[activeSite.id];
    if (marker) {
      map.setView([activeSite.lat, activeSite.lng], 15, { animate: true });
      marker.openPopup();
    }
  }, [activeSite]);

  return (
    <div className="relative">
      <div
        ref={elementRef}
        className="w-full h-[460px] rounded-2xl border border-slate-200 shadow-sm z-0 overflow-hidden"
      />
      {/* Map Legend */}
      <div className="absolute bottom-3 left-3 z-[400] bg-white/95 backdrop-blur-sm px-3 py-2 rounded-xl border border-slate-200 shadow-md flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-700">
        {Object.entries(STATUS_COLORS).map(([label, color]) => (
          <span key={label} className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-full border border-[#07355e]"
              style={{ backgroundColor: color }}
            />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
