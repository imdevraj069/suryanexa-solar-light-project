import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "../../../../lib/auth";
import { readOverrides, writeOverrides } from "../../../../lib/store";

export async function PATCH(request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { siteId, lifecycleStatus, issueFlag } = await request.json();
    if (!siteId) {
      return NextResponse.json(
        { success: false, message: "siteId is required" },
        { status: 400 }
      );
    }

    const store = await readOverrides();
    const current = store.sites[siteId] || {};

    store.sites[siteId] = {
      ...current,
      ...(lifecycleStatus !== undefined ? { lifecycleStatus } : {}),
      ...(issueFlag !== undefined ? { issueFlag } : {}),
      updatedAt: new Date().toISOString(),
    };

    await writeOverrides(store);

    return NextResponse.json({
      success: true,
      siteId,
      data: store.sites[siteId],
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: err.message || "Failed to update site" },
      { status: 500 }
    );
  }
}
