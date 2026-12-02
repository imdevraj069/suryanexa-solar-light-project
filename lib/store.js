import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const OVERRIDES_FILE = path.join(DATA_DIR, "overrides.json");

// In-memory fallback for read-only serverless environments (e.g. Vercel without KV)
let memoryStore = {
  sites: {}, // { [siteId]: { lifecycleStatus, issueFlag, updatedAt } }
  targets: {}, // { [villageName]: number }
};

export async function readOverrides() {
  // 1. Optional Upstash / Vercel KV REST support
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    try {
      const res = await fetch(`${process.env.KV_REST_API_URL}/get/ssl_overrides`, {
        headers: {
          Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}`,
        },
        cache: "no-store",
      });
      const json = await res.json();
      if (json?.result) {
        return JSON.parse(json.result);
      }
    } catch (err) {
      console.warn("KV read fallback:", err.message);
    }
  }

  // 2. Local JSON file fallback
  try {
    if (fs.existsSync(OVERRIDES_FILE)) {
      const raw = fs.readFileSync(OVERRIDES_FILE, "utf8");
      const parsed = JSON.parse(raw);
      memoryStore = parsed;
      return parsed;
    }
  } catch {
    // Ignore FS errors on read-only hosts
  }

  return memoryStore;
}

export async function writeOverrides(nextData) {
  memoryStore = nextData;

  // 1. Optional Upstash / Vercel KV REST support
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    try {
      await fetch(`${process.env.KV_REST_API_URL}/set/ssl_overrides`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(JSON.stringify(nextData)),
      });
    } catch (err) {
      console.warn("KV write fallback:", err.message);
    }
  }

  // 2. Local JSON file fallback
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(OVERRIDES_FILE, JSON.stringify(nextData, null, 2));
  } catch {
    // Expected on read-only serverless filesystems; memoryStore remains active
  }

  return nextData;
}
