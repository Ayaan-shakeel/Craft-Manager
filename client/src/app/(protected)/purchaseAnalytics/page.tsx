"use client";

import { useEffect, useState } from "react";
import { Loader2, BarChart3 } from "lucide-react";

import { getPurchaseAnalytics } from "@/services/purchaseAnalyticsService";
import { PurchaseAnalytics } from "@/types/purchaseAnalytics";

import PurchaseAnalyticsStats from "@/components/purchase-analytics/PurchaseAnalyticsStats";
import TopSuppliers from "@/components/purchase-analytics/TopSuppliers";
import TopPurchasedProducts from "@/components/purchase-analytics/TopPurchasedProducts";
import PurchaseSpendingChart from "@/components/purchase-analytics/PurchaseSpendingChart";
import RecentPurchases from "@/components/purchase-analytics/RecentPurchases";

export default function PurchaseAnalyticsPage() {
    const [analytics, setAnalytics] = useState<PurchaseAnalytics | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                setLoading(true);

                const data = await getPurchaseAnalytics();
                setAnalytics(data);
            } catch (error) {
                console.error("Failed to fetch purchase analytics:", error);
                setError("Failed to load purchase analytics. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, []);

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
            </div>
        );
    }

    if (error || !analytics) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/20">
                <p className="text-sm text-red-600 dark:text-red-400">
                    {error || "No analytics data available."}
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-6">
            {/* Page Header */}
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-100 p-3 dark:bg-orange-500/10">
                    <BarChart3 className="h-7 w-7 text-orange-600 dark:text-orange-400" />
                </div>

                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Purchase Analytics
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Track your purchasing performance and spending.
                    </p>
                </div>
            </div>

            {/* Statistics */}
            <PurchaseAnalyticsStats
                total_purchases={analytics.total_purchases}
                total_spending={analytics.total_spending}
                average_purchase_value={analytics.average_purchase_value}
            />

            {/* Monthly Spending */}
            <PurchaseSpendingChart data={analytics.monthly_spending} />

            {/* Suppliers and Products */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <TopSuppliers suppliers={analytics.top_suppliers} />

                <TopPurchasedProducts
                    products={analytics.top_purchased_products}
                />
            </div>

            {/* Recent Purchases */}
            <RecentPurchases purchases={analytics.recent_purchases} />
        </div>
    );
}