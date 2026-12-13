import { NextResponse } from "next/server";
import { callSheets } from "@/lib/google-sheets";
import { defaultSiteSettings, type SiteSettings } from "@/lib/site-settings";

export async function GET() {
  try {
    const result = await callSheets<{ settings?: Partial<SiteSettings> }>("publicSettings");
    return NextResponse.json(
      { settings: { ...defaultSiteSettings, ...result.settings } },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { settings: defaultSiteSettings },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
}
