import { NextResponse } from "next/server";
import { razorpay } from "@/lib/razorpay";

export async function POST(request: Request) {
  try {
    const cartDetails = await request.json();

    // Calculate total amount from cart
    const totalAmount = Object.values(cartDetails).reduce((acc: number, item: any) => {
      return acc + item.price * item.quantity;
    }, 0);

    const shipping = 6000; // ₹60 (in paise)
    const amountInPaise = totalAmount + shipping;

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      payment_capture: 1,
    });

    return NextResponse.json({ orderId: order.id, amount: amountInPaise });
  } catch (error: any) {
    console.error("Razorpay Order Creation Error:", error?.message || error);
    return NextResponse.json({ error: error?.message || "Internal server error" }, { status: 500 });
  }
}
