import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { callSheets } from "@/lib/google-sheets";

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await callSheets<{
      orders: Array<Record<string, string | number>>;
      settings: Record<string, unknown>;
      steadfastApiKeyConfigured: boolean;
      steadfastSecretKeyConfigured: boolean;
    }>("adminData");
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Could not load admin data:", error);
    return NextResponse.json(
      { error: "Google Sheets থেকে ডাটা লোড করা যায়নি" },
      { status: 502 },
    );
  }
}
