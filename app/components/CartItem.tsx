import { Minus, Plus, Trash2 } from "lucide-react";
import { CartItem as CartItemType } from "../lib/types";
import { useCartStore } from "../store/cartStore";

interface CartItemProps {
  item: CartItemType;
}

export default function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeItem } = useCartStore();

  return (
    <div className="flex items-center gap-4 bg-white p-4 rounded-lg shadow">
      <div className="w-20 h-20 bg-linear-to-br from-blue-100 to-purple-100 rounded flex items-center justify-center">
        <span className="text-3xl">📦</span>
      </div>

      <div className="flex-1">
        <h3 className="font-semibold text-lg">{item.product.name}</h3>
        <p className="text-sm text-gray-600">${item.product.price} each</p>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
          className="w-8 h-8 bg-gray-200 rounded flex items-center justify-center hover:bg-gray-300"
        >
          <Minus size={16} />
        </button>
        <span className="w-12 text-center font-semibold">{item.quantity}</span>
        <button
          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
          className="w-8 h-8 bg-gray-200 rounded flex items-center justify-center hover:bg-gray-300"
        >
          <Plus size={16} />
        </button>
      </div>

      <div className="w-24 text-right">
        <p className="font-bold text-lg">
          ${item.product.price * item.quantity}
        </p>
      </div>

      <button
        onClick={() => removeItem(item.product.id)}
        className="text-red-500 hover:text-red-700"
      >
        <Trash2 size={20} />
      </button>
    </div>
  );
}
