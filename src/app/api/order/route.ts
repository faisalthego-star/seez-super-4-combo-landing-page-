import { NextResponse } from "next/server";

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
    const order = (await request.json()) as Order;

    if (!order.name?.trim() || !/^01\d{9}$/.test(order.phone) || !order.address?.trim()) {
      return NextResponse.json(
        { error: "Invalid order details" },
        { status: 400 },
      );
    }

    const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;

    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...order,
            createdAt: new Date().toISOString(),
          }),
        });
      } catch {
        console.error("Google Sheets webhook unavailable");
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Could not process order" },
      { status: 500 },
    );
  }
}
