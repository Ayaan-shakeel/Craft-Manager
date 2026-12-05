"use client";

import { Trophy, ShoppingBag } from "lucide-react";
import { SupplierPerformance } from "@/types/supplierAnalytics";

interface TopSuppliersProps {
    suppliers: SupplierPerformance[];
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
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">

            <div className="mb-5 flex items-center gap-3">
                <div className="rounded-lg bg-yellow-50 p-2 dark:bg-yellow-950">
                    <Trophy className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                </div>

                <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Top Performing Suppliers
                    </h2>

                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Ranked by total purchase value
                    </p>
                </div>
            </div>

            {suppliers.length === 0 ? (
                <div className="py-10 text-center">
                    <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-gray-400" />

                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        No supplier purchases found yet.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {suppliers.map((supplier, index) => (
                        <div
                            key={supplier.supplier_id}
                            className="flex items-center justify-between gap-4 rounded-lg border border-gray-100 p-4 dark:border-gray-800"
                        >
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                                    {index + 1}
                                </div>

                                <div className="min-w-0">
                                    <h3 className="truncate font-medium text-gray-900 dark:text-white">
                                        {supplier.supplier_name}
                                    </h3>

                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {supplier.purchase_count} purchases
                                    </p>
                                </div>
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