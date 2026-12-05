"use client";

import {
    Users,
    ShoppingCart,
    Wallet,
    TrendingUp
} from "lucide-react";

import { SupplierAnalytics } from "@/types/supplierAnalytics";

interface SupplierAnalyticsStatsProps {
    analytics: SupplierAnalytics;
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(value);
};

export default function SupplierAnalyticsStats({
    analytics
}: SupplierAnalyticsStatsProps) {

    const stats = [
        {
            title: "Total Suppliers",
            value: analytics.total_suppliers,
            icon: Users,
            description: "Registered suppliers",
        },
        {
            title: "Total Purchases",
            value: analytics.total_purchases,
            icon: ShoppingCart,
            description: "Purchases made",
        },
        {
            title: "Total Spending",
            value: formatCurrency(analytics.total_spending),
            icon: Wallet,
            description: "Overall supplier spending",
        },
        {
            title: "Average Purchase",
            value: formatCurrency(analytics.average_purchase_value),
            icon: TrendingUp,
            description: "Average purchase value",
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                    <div
                        key={stat.title}
                        className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                {stat.title}
                            </p>

                            <div className="rounded-lg bg-blue-50 p-2 dark:bg-blue-950">
                                <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            </div>
                        </div>

                        <h3 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
                            {stat.value}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {stat.description}
                        </p>
                    </div>
                );
            })}
        </div>
    );
}