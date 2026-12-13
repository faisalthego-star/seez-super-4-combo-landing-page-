import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { getAdminData } from "@/lib/local-store";

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await getAdminData();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Could not load admin data from local storage:", error);
    return NextResponse.json(
      { error: "সার্ভার স্টোরেজ থেকে ডাটা লোড করা যায়নি" },
      { status: 500 },
    );
  }
}
