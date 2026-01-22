"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCartStore } from "../../store/cartStore";
import { useAuthStore } from "../../store/authStore";
import CartItem from "../../components/CartItem";
import { ShoppingBag } from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const { items, getTotalPrice, clearCart } = useCartStore();
  const user = useAuthStore((state) => state.user);

  const handleCheckout = () => {
    if (!user) {
      router.push("/login");
      return;
    }
    router.push("/checkout");
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={64} className="mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
          <p className="text-gray-600 mb-6">Add some products to get started</p>
          <Link
            href="/products"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Shop Now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

      <div className="space-y-4 mb-8">
        {items.map((item) => (
          <CartItem key={item.product.id} item={item} />
        ))}
      </div>

      <div className="bg-gray-50 p-6 rounded-lg">
        <div className="flex justify-between items-center mb-4">
          <span className="text-lg">Subtotal:</span>
          <span className="text-2xl font-bold">
            ${getTotalPrice().toFixed(2)}
          </span>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => clearCart()}
            className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition"
          >
            Clear Cart
          </button>
          <button
            onClick={handleCheckout}
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
