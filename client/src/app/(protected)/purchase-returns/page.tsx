"use client";

import { useEffect, useState } from "react";
import { RefreshCw, RotateCcw, AlertCircle } from "lucide-react";

import { getPurchaseReturns } from "@/services/purchaseReturnService";
import { PurchaseReturn } from "@/types/purchaseReturn";

export default function PurchaseReturnsPage() {
    const [returns, setReturns] = useState<PurchaseReturn[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchReturns = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getPurchaseReturns();
            setReturns(data);
        } catch (err) {
            console.error("Failed to fetch purchase returns:", err);
            setError("Unable to load purchase returns. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReturns();
    }, []);

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div className="space-y-6 p-6">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Purchase Returns
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Track and manage products returned to suppliers.
                    </p>
                </div>

                <button
                    onClick={fetchReturns}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                    <RefreshCw
                        size={16}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* Summary */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-orange-100 p-3 dark:bg-orange-500/10">
                        <RotateCcw
                            size={22}
                            className="text-orange-600 dark:text-orange-400"
                        />
                    </div>

                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Total Returns
                        </p>

                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                            {returns.length}
                        </h2>
                    </div>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {/* Returns Table */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">

                <div className="border-b border-gray-200 px-5 py-4 dark:border-gray-800">
                    <h2 className="font-semibold text-gray-900 dark:text-white">
                        Return History
                    </h2>
                </div>

                {loading ? (
                    <div className="flex justify-center py-16">
                        <RefreshCw
                            size={28}
                            className="animate-spin text-orange-500"
                        />
                    </div>
                ) : returns.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
                        <RotateCcw
                            size={36}
                            className="mb-3 text-gray-400"
                        />

                        <h3 className="font-semibold text-gray-900 dark:text-white">
                            No purchase returns yet
                        </h3>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Your purchase return records will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800/50 dark:text-gray-400">
                                <tr>
                                    <th className="px-5 py-4 font-medium">
                                        Return Number
                                    </th>

                                    <th className="px-5 py-4 font-medium">
                                        Purchase ID
                                    </th>

                                    <th className="px-5 py-4 font-medium">
                                        Return Date
                                    </th>

                                    <th className="px-5 py-4 font-medium">
                                        Reason
                                    </th>

                                    <th className="px-5 py-4 font-medium">
                                        Amount
                                    </th>

                                    <th className="px-5 py-4 font-medium">
                                        Status
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                                {returns.map((purchaseReturn) => (
                                    <tr
                                        key={purchaseReturn.id}
                                        className="transition hover:bg-gray-50 dark:hover:bg-gray-800/40"
                                    >
                                        <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-900 dark:text-white">
                                            {purchaseReturn.return_number}
                                        </td>

                                        <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                                            #{purchaseReturn.purchase_id}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-gray-600 dark:text-gray-300">
                                            {formatDate(purchaseReturn.created_at)}
                                        </td>

                                        <td className="max-w-xs truncate px-5 py-4 text-gray-600 dark:text-gray-300">
                                            {purchaseReturn.reason}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-900 dark:text-white">
                                            ₹{Number(purchaseReturn.total_amount).toFixed(2)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-500/10 dark:text-green-400">
                                                {purchaseReturn.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}