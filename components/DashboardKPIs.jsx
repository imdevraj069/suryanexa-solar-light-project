"use client";

import { MapPin, Building2, Camera, CheckCircle2 } from "lucide-react";

export default function DashboardKPIs({ sites }) {
  const totalSites = sites.length;
  const uniqueVillages = new Set(sites.map((s) => s.village)).size;
  const totalPhotos = sites.reduce((acc, s) => acc + (s.images?.length || 0), 0);
  const verifiedSites = sites.filter(
    (s) => s.verificationStatus === "Verified"
  ).length;

  const cards = [
    {
      label: "Surveyed Locations",
      value: totalSites,
      sub: "Active GPS points",
      icon: MapPin,
      color: "text-amber-600",
      bg: "bg-amber-50",
      border: "border-amber-200/70",
    },
    {
      label: "Villages Covered",
      value: uniqueVillages,
      sub: "Across selected project",
      icon: Building2,
      color: "text-[#07355e]",
      bg: "bg-blue-50",
      border: "border-blue-200/70",
    },
    {
      label: "Geotagged Photos",
      value: totalPhotos,
      sub: "Live from Google Drive",
      icon: Camera,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      border: "border-emerald-200/70",
    },
    {
      label: "Verified Sites",
      value: verifiedSites,
      sub: `${totalSites > 0 ? Math.round((verifiedSites / totalSites) * 100) : 0}% completion`,
      icon: CheckCircle2,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      border: "border-indigo-200/70",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`bg-white rounded-2xl p-5 border ${card.border} shadow-sm flex items-center justify-between transition hover:shadow-md`}
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {card.label}
            </p>
            <p className="text-3xl font-extrabold text-slate-800 mt-1">
              {card.value}
            </p>
            <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
          </div>
          <div
            className={`w-12 h-12 rounded-xl ${card.bg} ${card.color} flex items-center justify-center shrink-0`}
          >
            <card.icon className="w-6 h-6" />
          </div>
        </div>
      ))}
    </div>
  );
}
