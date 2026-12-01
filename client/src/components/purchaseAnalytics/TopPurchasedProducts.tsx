import { Package } from "lucide-react";
import { TopPurchasedProduct } from "@/types/purchaseAnalytics";

interface TopPurchasedProductsProps {
    products: TopPurchasedProduct[];
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(value);
};

export default function TopPurchasedProducts({
    products,
}: TopPurchasedProductsProps) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
            <div className="mb-5 flex items-center gap-3">
                <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-500/10">
                    <Package className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>

                <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Top Purchased Products
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Products ranked by purchased quantity
                    </p>
                </div>
            </div>

            {products.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-500">
                    No purchased product data available.
                </p>
            ) : (
                <div className="space-y-4">
                    {products.map((product, index) => (
                        <div
                            key={product.inventory_id}
                            className="flex items-center justify-between gap-4"
                        >
                            <div className="flex min-w-0 items-center gap-3">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                                    {index + 1}
                                </span>

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
                                        {product.product_name}
                                    </p>

                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {product.total_quantity} units purchased
                                    </p>
                                </div>
                            </div>

                            <p className="shrink-0 text-sm font-semibold text-gray-900 dark:text-white">
                                {formatCurrency(product.total_spending)}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}