"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { formatCurrencyString } from "use-shopping-cart"
const { useShoppingCart } = require("use-shopping-cart")

import { Button } from "@/components/ui/button";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export function CartSummary() {
  const { formattedTotalPrice, totalPrice = 0, cartCount = 0, cartDetails } =
    useShoppingCart();

  const shippingAmount = cartCount > 0 ? 6000 : 0;
  const totalAmount = totalPrice + shippingAmount;

  const [isLoading, setIsLoading] = useState(false);
  const isDisabled = cartCount === 0 || isLoading;

  async function onCheckout() {
    try {
      setIsLoading(true);

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cartDetails),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("Checkout error:", data.error);
        setIsLoading(false);
        return;
      }

      if (!window.Razorpay) {
        alert("Razorpay SDK not loaded. Please refresh the page.");
        setIsLoading(false);
        return;
      }

      const options = {
        key: "rzp_test_RScolLnKZcCN8O",
        amount: data.amount, // should be in paise
        currency: "INR",
        name: "Your Store Name",
        description: "Order Payment",
        order_id: data.orderId,
        handler: function (response: any) {
          console.log("Payment successful", response);
          window.location.href = "/success";
        },
        prefill: {
          name: "Customer Name",
          email: "customer@example.com",
          contact: "9000090000",
        },
        theme: { color: "#000000" },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error("Checkout error:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="mt-16 rounded-lg border-2 border-gray-200 bg-gray-50 px-4 py-6 shadow-md dark:border-gray-900 dark:bg-black sm:p-6 lg:col-span-5 lg:mt-0 lg:p-8">
      <h2 id="summary-heading" className="text-lg font-medium">
        Order summary
      </h2>

      <dl className="mt-6 space-y-4">
        <div className="flex items-center justify-between">
          <dt className="text-sm">Subtotal</dt>
          <dd className="text-sm font-medium">{formattedTotalPrice}</dd>
        </div>

        <div className="flex items-center justify-between border-t border-gray-200 pt-4 dark:border-gray-600">
          <dt className="flex items-center text-sm">Shipping estimate</dt>
          <dd className="text-sm font-medium">
            {formatCurrencyString({ value: shippingAmount, currency: "INR" })}
          </dd>
        </div>

        <div className="flex items-center justify-between border-t border-gray-200 pt-4 dark:border-gray-600">
          <dt className="text-base font-medium">Order total</dt>
          <dd className="text-base font-medium">
            {formatCurrencyString({ value: totalAmount, currency: "INR" })}
          </dd>
        </div>
      </dl>

      <div className="mt-6">
        <Button onClick={onCheckout} className="w-full" disabled={isDisabled}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isLoading ? "Processing..." : "Checkout"}
        </Button>
      </div>
    </section>
  );
}
