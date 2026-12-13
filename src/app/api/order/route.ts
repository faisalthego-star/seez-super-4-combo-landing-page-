import { NextResponse } from "next/server";
import { callSheets } from "@/lib/google-sheets";
import { defaultSiteSettings, type SiteSettings } from "@/lib/site-settings";

type Order = {
  name: string;
  phone: string;
  address: string;
  product: string;
  price: number;
  quantity: number;
  payment: string;
  delivery: string;
};

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid order details" }, { status: 400 });
    }
    const order = body as Partial<Order>;

    if (
      typeof order.name !== "string" || !order.name.trim() ||
      typeof order.phone !== "string" || !/^01\d{9}$/.test(order.phone) ||
      typeof order.address !== "string" || !order.address.trim()
    ) {
      return NextResponse.json(
        { error: "Invalid order details" },
        { status: 400 },
      );
    }

    const stored = await callSheets<{ settings?: Partial<SiteSettings> }>("publicSettings");
    const settings = { ...defaultSiteSettings, ...stored.settings };
    const result = await callSheets<{ orderNumber: string }>("createOrder", {
      order: {
        ...order,
        product: settings.productName,
        price: settings.price,
        quantity: 1,
        payment: "Cash on Delivery",
        delivery: "Free",
      },
    });
    return NextResponse.json({ success: true, orderNumber: result.orderNumber });
  } catch {
    return NextResponse.json(
      { error: "অর্ডারটি Google Sheets-এ সেভ করা যায়নি" },
      { status: 502 },
    );
  }
}
