import { Product } from "@/types/product.type";

type StockState = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" | "PREORDER";

type GetStockStateProps = Pick<
  Product,
  "inStock" | "quantity" | "allowPreorder"
>;

const LOW_STOCK_THRESHOLD = 10;

export const STOCK_UI = {
  IN_STOCK: {
    label: "In Stock",
    color: "text-green-600",
    icon: "✓",
  },
  LOW_STOCK: {
    label: "Only few left",
    color: "text-orange-600",
    icon: "⚠",
  },
  OUT_OF_STOCK: {
    label: "Out of Stock",
    color: "text-red-600",
    icon: "✕",
  },
  PREORDER: {
    label: "Available for Pre-order",
    color: "text-blue-600",
    icon: "⏳",
  },
};

export const getStockState = (product: GetStockStateProps): StockState => {
  if (product.inStock && product.quantity > LOW_STOCK_THRESHOLD) {
    return "IN_STOCK";
  }
  if (product.inStock && product.quantity <= LOW_STOCK_THRESHOLD) {
    return "LOW_STOCK";
  }
  if (!product.inStock && product.allowPreorder) {
    return "PREORDER";
  }

  return "OUT_OF_STOCK";
};
