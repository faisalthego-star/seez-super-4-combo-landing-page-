import { NextResponse } from "next/server";
import { createOrder, getSiteSettings } from "@/lib/local-store";
import { defaultSiteSettings } from "@/lib/site-settings";

type Order = {
  name: string;
  phone: string;
  address: string;
  quantity: number;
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
      order.name.length > 100 ||
      typeof order.phone !== "string" || !/^01\d{9}$/.test(order.phone) ||
      typeof order.address !== "string" || !order.address.trim() ||
      order.address.length > 1000 ||
      typeof order.quantity !== "number" || ![1, 2, 3].includes(order.quantity)
    ) {
      return NextResponse.json(
        { error: "Invalid order details" },
        { status: 400 },
      );
    }

    const storedSettings = await getSiteSettings();
    const settings = { ...defaultSiteSettings, ...storedSettings };
    const result = await createOrder({
      name: order.name,
      phone: order.phone,
      address: order.address,
      product: settings.productName,
      price: settings.price * order.quantity,
      quantity: order.quantity,
      payment: "Cash on Delivery",
      delivery: "Free",
    });
    return NextResponse.json({
      success: true,
      orderNumber: result.orderNumber,
      price: result.price,
    });
  } catch (error) {
    console.error("Could not save order to local server storage:", error);
    return NextResponse.json(
      { error: "অর্ডারটি সার্ভারে সেভ করা যায়নি" },
      { status: 500 },
    );
  }
}
