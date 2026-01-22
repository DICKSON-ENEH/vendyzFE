"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { productsAPI } from "../../../lib/api";
import { useCartStore } from "../../../store/cartStore";
import { Product } from "../../../lib/types";
import toast from "react-hot-toast";
import { ShoppingCart, Package, DollarSign } from "lucide-react";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    fetchProduct();
  }, [params.id]);

  const fetchProduct = async () => {
    try {
      const response = await productsAPI.getById(params.id as string);
      setProduct(response.data);
    } catch (error) {
      toast.error("Product not found");
      router.push("/products");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, quantity);
    toast.success(`Added ${quantity} item(s) to cart!`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading product...</div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <button
        onClick={() => router.push("/products")}
        className="text-blue-600 hover:underline mb-6"
      >
        ← Back to Products
      </button>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Product Image */}
        <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg aspect-square flex items-center justify-center">
          <span className="text-9xl">📦</span>
        </div>

        {/* Product Info */}
        <div>
          <div className="mb-6">
            <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span>SKU: {product.sku}</span>
              <span
                className={`px-2 py-1 rounded ${
                  product.quantity > 0
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {product.quantity > 0 ? "In Stock" : "Out of Stock"}
              </span>
            </div>
          </div>

          <div className="mb-6">
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-5xl font-bold text-blue-600">
                ${product.price}
              </span>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Description</h2>
            <p className="text-gray-700 leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <label className="font-medium">Quantity:</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 bg-gray-200 rounded hover:bg-gray-300"
                >
                  -
                </button>
                <span className="w-12 text-center font-semibold">
                  {quantity}
                </span>
                <button
                  onClick={() =>
                    setQuantity(Math.min(product.quantity, quantity + 1))
                  }
                  className="w-10 h-10 bg-gray-200 rounded hover:bg-gray-300"
                >
                  +
                </button>
              </div>
              <span className="text-sm text-gray-600">
                {product.quantity} available
              </span>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={product.quantity === 0}
              className="w-full bg-blue-600 text-white py-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 transition flex items-center justify-center gap-2 text-lg font-semibold"
            >
              <ShoppingCart size={24} />
              Add to Cart - ${product.price * quantity}
            </button>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2 text-gray-600">
              <Package size={20} />
              <span className="text-sm">Free Shipping</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <DollarSign size={20} />
              <span className="text-sm">Secure Payment</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
