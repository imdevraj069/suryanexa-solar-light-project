import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "../../../../lib/auth";
import { readOverrides, writeOverrides } from "../../../../lib/store";

export async function PUT(request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { village, target } = await request.json();
    if (!village || isNaN(Number(target))) {
      return NextResponse.json(
        { success: false, message: "Valid village and target number required" },
        { status: 400 }
      );
    }

    const store = await readOverrides();
    store.targets[village] = Math.max(0, Number(target));
    await writeOverrides(store);

    return NextResponse.json({
      success: true,
      village,
      target: store.targets[village],
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: err.message || "Failed to update target" },
      { status: 500 }
    );
  }
}
