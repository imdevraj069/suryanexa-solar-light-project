import { NextResponse } from "next/server";
import {
  parseCSV,
  normalizeDriveImages,
  detectProject,
} from "../../../lib/csvParser";

export const revalidate = 60; // Revalidate every 60 seconds

const DEFAULT_SHEET_URL =
  "https://docs.google.com/spreadsheets/d/1IRZmQlJiswhcJsZZSbFh2ibSpow7_613phTePKflUCg/export?format=csv";

export async function GET() {
  try {
    const csvUrl = process.env.GOOGLE_SHEET_CSV_URL || DEFAULT_SHEET_URL;
    const response = await fetch(csvUrl, {
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch Google Sheet CSV: ${response.status}`);
    }

    const csvText = await response.text();
    const rows = parseCSV(csvText);

    if (rows.length < 2) {
      return NextResponse.json({
        success: true,
        sites: [],
        lastSynced: new Date().toISOString(),
      });
    }

    // Skip header row
    const dataRows = rows.slice(1);

    const sites = dataRows
      .map((cols, index) => {
        const timestamp = cols[0] || "";
        const village = cols[1] || "Unknown Village";
        const rawPhotos = cols[2] || "";
        const rawCoords = cols[3] || "";
        const remarks = cols[4] || "";

        // Parse Lat/Lng
        const coordParts = rawCoords.split(",").map((c) => parseFloat(c.trim()));
        const lat = coordParts[0];
        const lng = coordParts[1];
        const hasValidCoords = !isNaN(lat) && !isNaN(lng);

        const images = normalizeDriveImages(rawPhotos);
        const project = detectProject(village, lat, lng);
        const siteId = `SSL-${project.slice(0, 3).toUpperCase()}-${String(
          index + 1
        ).padStart(3, "0")}`;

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
        };
      })
      .filter((site) => site.village !== "Unknown Village" || site.lat !== null);

    return NextResponse.json({
      success: true,
      count: sites.length,
      sites,
      lastSynced: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Survey API Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to load survey data",
        sites: [],
      },
      { status: 500 }
    );
  }
}
