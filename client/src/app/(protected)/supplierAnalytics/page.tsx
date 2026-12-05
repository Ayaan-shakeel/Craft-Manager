"use client";

import { useEffect, useState } from "react";
import { Loader2, Users } from "lucide-react";

import { getSupplierAnalytics } from "@/services/supplierAnalyticsService";
import { SupplierAnalytics } from "@/types/supplierAnalytics";

import SupplierAnalyticsStats from "@/components/supplier-analytics/SupplierAnalyticsStats";
import TopSuppliers from "@/components/supplier-analytics/TopSuppliers";

export default function SupplierAnalyticsPage() {
    const [analytics, setAnalytics] = useState<SupplierAnalytics | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                setLoading(true);

                const data = await getSupplierAnalytics();
                setAnalytics(data);

            } catch (error) {
                console.error("Failed to fetch supplier analytics:", error);
                setError("Failed to load supplier analytics. Please try again.");

            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, []);

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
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
                <div className="rounded-xl bg-blue-100 p-3 dark:bg-blue-500/10">
                    <Users className="h-7 w-7 text-blue-600 dark:text-blue-400" />
                </div>

                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Supplier Analytics
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Analyze supplier performance and purchasing relationships.
                    </p>
                </div>
            </div>

            {/* Statistics */}
            <SupplierAnalyticsStats analytics={analytics} />

            {/* Top Performing Suppliers */}
            <TopSuppliers suppliers={analytics.suppliers} />

        </div>
    );
}