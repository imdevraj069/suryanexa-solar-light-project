import { NextResponse } from "next/server";
import {
  parseCSV,
  normalizeDriveImages,
  detectProject,
} from "../../../lib/csvParser";
import { readOverrides } from "../../../lib/store";

export const dynamic = "force-dynamic";

const DEFAULT_SHEET_URL =
  "https://docs.google.com/spreadsheets/d/1IRZmQlJiswhcJsZZSbFh2ibSpow7_613phTePKflUCg/export?format=csv";

function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function GET() {
  try {
    const csvUrl = process.env.GOOGLE_SHEET_CSV_URL || DEFAULT_SHEET_URL;
    const [response, overrides] = await Promise.all([
      fetch(csvUrl, { next: { revalidate: 60 } }),
      readOverrides(),
    ]);

    if (!response.ok) {
      throw new Error(`Failed to fetch Google Sheet CSV: ${response.status}`);
    }

    const csvText = await response.text();
    const rows = parseCSV(csvText);

    if (rows.length < 2) {
      return NextResponse.json({
        success: true,
        sites: [],
        targets: overrides.targets || {},
        lastSynced: new Date().toISOString(),
      });
    }

    const dataRows = rows.slice(1);

    const sites = dataRows
      .map((cols, index) => {
        const timestamp = cols[0] || "";
        const village = cols[1] || "Unknown Village";
        const rawPhotos = cols[2] || "";
        const rawCoords = cols[3] || "";
        const remarks = cols[4] || "";

        const coordParts = rawCoords.split(",").map((c) => parseFloat(c.trim()));
        const lat = coordParts[0];
        const lng = coordParts[1];
        const hasValidCoords = !isNaN(lat) && !isNaN(lng);

        const images = normalizeDriveImages(rawPhotos);
        const project = detectProject(village, lat, lng);
        const siteId = `SSL-${project.slice(0, 3).toUpperCase()}-${String(
          index + 1
        ).padStart(3, "0")}`;

        const siteOverride = overrides.sites?.[siteId] || {};

        return {
          id: index + 1,
          siteId,
          timestamp,
          village,
          project,
          lat: hasValidCoords ? lat : null,
          lng: hasValidCoords ? lng : null,
          gmapsLink: hasValidCoords
            ? `https://www.google.com/maps?q=${lat},${lng}`
            : null,
          images,
          remarks: remarks || "No remarks provided",
          verificationStatus:
            hasValidCoords && images.length > 0 ? "Verified" : "Pending",
          lifecycleStatus: siteOverride.lifecycleStatus || "Surveyed",
          issueFlag: siteOverride.issueFlag || "None",
          duplicateDistanceMeters: null,
        };
      })
      .filter((site) => site.village !== "Unknown Village" || site.lat !== null);

    // Proximity / Duplicate Detection (<= 15 meters)
    for (let i = 0; i < sites.length; i++) {
      const a = sites[i];
      if (a.lat === null || a.lng === null) continue;
      let minDist = Infinity;
      for (let j = 0; j < sites.length; j++) {
        if (i === j) continue;
        const b = sites[j];
        if (b.lat === null || b.lng === null) continue;
        const d = haversineMeters(a.lat, a.lng, b.lat, b.lng);
        if (d < minDist) minDist = d;
      }
      if (minDist <= 15) {
        a.duplicateDistanceMeters = Math.round(minDist);
      }
    }

    return NextResponse.json({
      success: true,
      count: sites.length,
      sites,
      targets: overrides.targets || {},
      lastSynced: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Survey API Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to load survey data",
        sites: [],
        targets: {},
      },
      { status: 500 }
    );
  }
}
