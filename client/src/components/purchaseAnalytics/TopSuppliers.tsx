import { TopSupplier } from "@/types/purchaseAnalytics";
import { Building2 } from "lucide-react";

interface TopSuppliersProps {
    suppliers: TopSupplier[];
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(value);
};

export default function TopSuppliers({ suppliers }: TopSuppliersProps) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
            <div className="mb-5 flex items-center gap-3">
                <div className="rounded-lg bg-orange-100 p-2 dark:bg-orange-500/10">
                    <Building2 className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                </div>

                <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Top Suppliers
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Suppliers by total purchase value
                    </p>
                </div>
            </div>

            {suppliers.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-500">
                    No supplier purchase data available.
                </p>
            ) : (
                <div className="space-y-4">
                    {suppliers.map((supplier, index) => (
                        <div
                            key={supplier.supplier_id}
                            className="flex items-center justify-between gap-4"
                        >
                            <div className="flex min-w-0 items-center gap-3">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                                    {index + 1}
                                </span>

                                <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
                                    {supplier.supplier_name}
                                </p>
                            </div>

                            <p className="shrink-0 text-sm font-semibold text-gray-900 dark:text-white">
                                {formatCurrency(supplier.total_spending)}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}