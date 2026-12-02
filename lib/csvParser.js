/**
 * Parses a CSV string into an array of row arrays, handling quoted commas & newlines.
 */
export function parseCSV(csvText) {
  const rows = [];
  let currentRow = [];
  let currentVal = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentVal += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      currentRow.push(currentVal.trim());
      currentVal = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && nextChar === "\n") i++;
      if (currentVal.length > 0 || currentRow.length > 0) {
        currentRow.push(currentVal.trim());
        rows.push(currentRow);
        currentRow = [];
        currentVal = "";
      }
    } else {
      currentVal += char;
    }
  }

  if (currentVal.length > 0 || currentRow.length > 0) {
    currentRow.push(currentVal.trim());
    rows.push(currentRow);
  }

  return rows;
}

/**
 * Extracts Google Drive file IDs from URLs and returns direct embeddable image URLs.
 */
export function normalizeDriveImages(rawField) {
  if (!rawField) return [];
  const urls = rawField.split(/[\s,]+/).filter(Boolean);
  return urls
    .map((u) => {
      const idMatch =
        u.match(/[?&]id=([a-zA-Z0-9_-]+)/) ||
        u.match(/\/d\/([a-zA-Z0-9_-]+)/);
      if (idMatch && idMatch[1]) {
        return {
          id: idMatch[1],
          thumbnailUrl: `https://lh3.googleusercontent.com/d/${idMatch[1]}=w800`,
          fullUrl: `https://lh3.googleusercontent.com/d/${idMatch[1]}`,
          driveUrl: u,
        };
      }
      return null;
    })
    .filter(Boolean);
}

/**
 * Determines project region (Aurangabad vs Prayagraj) from coordinates or village text.
 */
export function detectProject(village, lat, lng) {
  const lower = (village || "").toLowerCase();
  if (lower.includes("prayagraj") || lower.includes("allahabad")) {
    return "Prayagraj";
  }
  if (
    lower.includes("sillod") ||
    lower.includes("aurangabad") ||
    lower.includes("chhatrapati")
  ) {
    return "Aurangabad";
  }
  // Coordinate fallback: Aurangabad ~19.8-20.8 N, 75.0-76.2 E; Prayagraj ~25.0-25.8 N, 81.5-82.5 E
  if (!isNaN(lat) && !isNaN(lng)) {
    if (lat >= 24.5 && lat <= 26.5 && lng >= 81.0 && lng <= 83.0) {
      return "Prayagraj";
    }
    if (lat >= 19.0 && lat <= 21.5 && lng >= 74.5 && lng <= 76.5) {
      return "Aurangabad";
    }
  }
  return "Aurangabad";
}
