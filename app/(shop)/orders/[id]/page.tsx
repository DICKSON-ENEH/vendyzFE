"use client";

import { JSX, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ordersAPI, paymentsAPI } from "../../../lib/api";
import { useAuthStore } from "../../../store/authStore";
import { Order, Payment } from "../../../lib/types";
import toast from "react-hot-toast";
import { Package, CreditCard, Truck, CheckCircle } from "lucide-react";

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [order, setOrder] = useState<Order | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    fetchOrderDetails();
  }, [user, params.id]);

  const fetchOrderDetails = async () => {
    try {
      const orderResponse = await ordersAPI.getById(params.id as string);
      setOrder(orderResponse.data);

      if (orderResponse.data.paymentId) {
        const paymentResponse = await paymentsAPI.getByOrderId(
          params.id as string,
        );
        setPayment(paymentResponse.data);
      }
    } catch (error) {
      toast.error("Failed to load order details");
      router.push("/orders");
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    const icons: Record<string, JSX.Element> = {
      pending: <Package className="text-yellow-500" size={24} />,
      confirmed: <CreditCard className="text-blue-500" size={24} />,
      processing: <Package className="text-purple-500" size={24} />,
      shipped: <Truck className="text-indigo-500" size={24} />,
      delivered: <CheckCircle className="text-green-500" size={24} />,
      cancelled: <Package className="text-red-500" size={24} />,
    };
    return icons[status] || icons.pending;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading order details...</div>
      </div>
    );
  }

  if (!order) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <button
          onClick={() => router.push("/orders")}
          className="text-blue-600 hover:underline mb-4"
        >
          ← Back to Orders
        </button>
        <h1 className="text-3xl font-bold">Order Details</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Order Info */}
        <div className="md:col-span-2 space-y-6">
          {/* Status */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center gap-4">
              {getStatusIcon(order.status)}
              <div>
                <h2 className="text-xl font-semibold capitalize">
                  {order.status}
                </h2>
                <p className="text-sm text-gray-600">
                  Order placed on{" "}
                  {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Order Items</h2>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-center border-b pb-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded flex items-center justify-center">
                      <span className="text-2xl">📦</span>
                    </div>
                    <div>
                      <h3 className="font-semibold">{item.productName}</h3>
                      <p className="text-sm text-gray-600">
                        Quantity: {item.quantity}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      ${item.price * item.quantity}
                    </p>
                    <p className="text-sm text-gray-600">${item.price} each</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Info */}
          {payment && (
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold mb-4">
                Payment Information
              </h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Method:</span>
                  <span className="font-medium capitalize">
                    {payment.paymentMethod.replace("_", " ")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Status:</span>
                  <span
                    className={`font-medium capitalize ${
                      payment.status === "completed"
                        ? "text-green-600"
                        : payment.status === "failed"
                          ? "text-red-600"
                          : "text-yellow-600"
                    }`}
                  >
                    {payment.status}
                  </span>
                </div>
                {payment.transactionId && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Transaction ID:</span>
                    <span className="font-mono text-sm">
                      {payment.transactionId}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Summary */}
        <div>
          <div className="bg-white p-6 rounded-lg shadow sticky top-4">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Order ID:</span>
                <span className="font-mono text-xs">
                  {order.id.slice(0, 8)}...
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Items:</span>
                <span>{order.items.length}</span>
              </div>
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span className="text-blue-600">${order.totalAmount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
