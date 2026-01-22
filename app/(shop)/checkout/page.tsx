"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "../../store/cartStore";
import { useAuthStore } from "../../store/authStore";
import { ordersAPI, paymentsAPI } from "../../lib/api";
import toast from "react-hot-toast";
import { CreditCard, Lock } from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotalPrice, clearCart } = useCartStore();
  const user = useAuthStore((state) => state.user);
  const [loading, setLoading] = useState(false);
  const [paymentData, setPaymentData] = useState({
    cardNumber: "",
    cardholderName: "",
    expiryDate: "",
    cvv: "",
    paymentMethod: "credit_card",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please login to continue");
      router.push("/login");
      return;
    }

    setLoading(true);

    try {
      const orderItems = items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      }));

      const orderResponse = await ordersAPI.create({ items: orderItems });
      const order = orderResponse.data;

      const paymentResponse = await paymentsAPI.create({
        orderId: order.id,
        amount: getTotalPrice(),
        paymentMethod: paymentData.paymentMethod,
      });

      const payment = paymentResponse.data;

      await paymentsAPI.process({
        paymentId: payment.id,
        cardNumber: paymentData.cardNumber,
        cardholderName: paymentData.cardholderName,
        expiryDate: paymentData.expiryDate,
        cvv: paymentData.cvv,
      });

      toast.success("Order placed successfully!");
      clearCart();
      router.push(`/orders/${order.id}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    router.push("/cart");
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Order Summary */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
          <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-[#000]">
            {items.map((item) => (
              <div key={item.product.id} className="flex justify-between">
                <span>
                  {item.product.name} x {item.quantity}
                </span>
                <span>${item.product.price * item.quantity}</span>
              </div>
            ))}
            <div className="border-t pt-2 mt-2">
              <div className="flex justify-between font-bold text-lg">
                <span>Total:</span>
                <span>${getTotalPrice().toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <CreditCard size={24} />
            Payment Details
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Card Number
              </label>
              <input
                type="text"
                required
                placeholder="1234 5678 9012 3456"
                maxLength={16}
                className="w-full px-3 py-2 border rounded-md"
                value={paymentData.cardNumber}
                onChange={(e) =>
                  setPaymentData({ ...paymentData, cardNumber: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Cardholder Name
              </label>
              <input
                type="text"
                required
                placeholder="John Doe"
                className="w-full px-3 py-2 border rounded-md"
                value={paymentData.cardholderName}
                onChange={(e) =>
                  setPaymentData({
                    ...paymentData,
                    cardholderName: e.target.value,
                  })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Expiry Date
                </label>
                <input
                  type="text"
                  required
                  placeholder="MM/YY"
                  maxLength={5}
                  className="w-full px-3 py-2 border rounded-md"
                  value={paymentData.expiryDate}
                  onChange={(e) =>
                    setPaymentData({
                      ...paymentData,
                      expiryDate: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">CVV</label>
                <input
                  type="text"
                  required
                  placeholder="123"
                  maxLength={3}
                  className="w-full px-3 py-2 border rounded-md"
                  value={paymentData.cvv}
                  onChange={(e) =>
                    setPaymentData({ ...paymentData, cvv: e.target.value })
                  }
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition flex items-center justify-center gap-2"
            >
              <Lock size={18} />
              {loading ? "Processing..." : `Pay $${getTotalPrice().toFixed(2)}`}
            </button>

            <p className="text-xs text-gray-500 text-center">
              🔒 Your payment information is secure and encrypted
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
