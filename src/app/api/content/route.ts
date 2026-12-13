import { NextResponse } from "next/server";
import { getSiteSettings } from "@/lib/local-store";

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json({ settings }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Could not load storefront settings from local storage:", error);
    return NextResponse.json(
      { error: "সার্ভার স্টোরেজ থেকে সেটিংস লোড করা যায়নি" },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
