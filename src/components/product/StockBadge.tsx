interface StockBadgeProps {
  stock: number
}

export default function StockBadge({ stock }: StockBadgeProps) {
  if (stock === 0) {
    return <span className="text-xs font-medium text-red-400">Out of Stock</span>
  }
  if (stock <= 5) {
    return <span className="text-xs font-medium text-amber-500">Only {stock} left!</span>
  }
  return <span className="text-xs font-medium text-green-600 dark:text-green-400">In Stock</span>
}
