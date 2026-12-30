"use client";

import { useEffect, useState } from "react";
import {
    RefreshCw,
    RotateCcw,
    AlertCircle,
    Eye,
    X,
    Loader2,
} from "lucide-react";

import {
    getPurchaseReturns,
    getSinglePurchaseReturn,
    getPurchaseReturnItems,
} from "@/services/purchaseReturnService";

import {
    PurchaseReturn,
    PurchaseReturnDetail,
    PurchaseReturnItem,
} from "@/types/purchaseReturn";

import CreatePurchaseReturn from "@/components/purchases/CreatePurchaseReturn";

export default function PurchaseReturnsPage() {
    const [returns, setReturns] = useState<PurchaseReturn[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedReturn, setSelectedReturn] =
        useState<PurchaseReturnDetail | null>(null);

    const [selectedItems, setSelectedItems] =
        useState<PurchaseReturnItem[]>([]);

    const [loadingDetails, setLoadingDetails] = useState(false);
    const [detailsError, setDetailsError] = useState("");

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

    const formatCurrency = (amount: number) => {
        return `₹${Number(amount).toFixed(2)}`;
    };

    const handleViewDetails = async (returnId: number) => {
        try {
            setLoadingDetails(true);
            setDetailsError("");
            setSelectedReturn(null);
            setSelectedItems([]);

            const [returnData, itemsData] = await Promise.all([
                getSinglePurchaseReturn(returnId),
                getPurchaseReturnItems(returnId),
            ]);

            setSelectedReturn(returnData);
            setSelectedItems(itemsData);
        } catch (err: any) {
            console.error("Failed to fetch return details:", err);

            setDetailsError(
                err.response?.data?.detail ||
                "Unable to load purchase return details."
            );
        } finally {
            setLoadingDetails(false);
        }
    };

    const closeDetails = () => {
        setSelectedReturn(null);
        setSelectedItems([]);
        setDetailsError("");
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

            {/* Create Return Form */}
            <CreatePurchaseReturn onSuccess={fetchReturns} />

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

            {/* Return History */}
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
                        <RotateCcw size={36} className="mb-3 text-gray-400" />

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
                                    <th className="px-5 py-4 font-medium">
                                        Action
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
                                            {formatCurrency(purchaseReturn.total_amount)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-500/10 dark:text-green-400">
                                                {purchaseReturn.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <button
                                                onClick={() =>
                                                    handleViewDetails(purchaseReturn.id)
                                                }
                                                className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 transition hover:border-orange-500 hover:text-orange-600 dark:border-gray-700 dark:text-gray-300 dark:hover:text-orange-400"
                                            >
                                                <Eye size={15} />
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Return Details Modal */}
            {(loadingDetails || selectedReturn || detailsError) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">
                        {/* Modal Header */}
                        <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 dark:border-gray-800 dark:bg-gray-900">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                    Purchase Return Details
                                </h2>

                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Complete return information
                                </p>
                            </div>

                            <button
                                onClick={closeDetails}
                                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6">
                            {loadingDetails ? (
                                <div className="flex flex-col items-center justify-center py-16">
                                    <Loader2
                                        size={32}
                                        className="animate-spin text-orange-500"
                                    />

                                    <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                                        Loading return details...
                                    </p>
                                </div>
                            ) : detailsError ? (
                                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
                                    <AlertCircle size={18} />
                                    {detailsError}
                                </div>
                            ) : selectedReturn ? (
                                <div className="space-y-6">
                                    {/* Return Information */}
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Return Number
                                            </p>
                                            <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                                                {selectedReturn.return_number}
                                            </p>
                                        </div>

                                        <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Purchase ID
                                            </p>
                                            <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                                                #{selectedReturn.purchase_id}
                                            </p>
                                        </div>

                                        <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Return Date
                                            </p>
                                            <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                                                {formatDate(selectedReturn.created_at)}
                                            </p>
                                        </div>

                                        <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Status
                                            </p>
                                            <span className="mt-2 inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-500/10 dark:text-green-400">
                                                {selectedReturn.status}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Return Reason */}
                                    <div>
                                        <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">
                                            Return Reason
                                        </h3>

                                        <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                                            {selectedReturn.reason}
                                        </p>
                                    </div>

                                    {/* Returned Products */}
                                    <div>
                                        <h3 className="mb-3 font-semibold text-gray-900 dark:text-white">
                                            Returned Products
                                        </h3>

                                        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
                                            <table className="w-full text-left text-sm">
                                                <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                                                    <tr>
                                                        <th className="px-4 py-3">
                                                            Product
                                                        </th>
                                                        <th className="px-4 py-3">
                                                            Quantity
                                                        </th>
                                                        <th className="px-4 py-3">
                                                            Unit Cost
                                                        </th>
                                                        <th className="px-4 py-3">
                                                            Subtotal
                                                        </th>
                                                    </tr>
                                                </thead>

                                                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                                                    {selectedItems.map((item) => (
                                                        <tr key={item.id}>
                                                            <td className="px-4 py-3">
                                                                <div className="font-medium text-gray-900 dark:text-white">
                                                                    {item.product_name}
                                                                </div>

                                                                <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                                                    SKU: {item.sku || "N/A"}
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                                                                {item.quantity}
                                                            </td>

                                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                                                                {formatCurrency(item.unit_cost)}
                                                            </td>

                                                            <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                                                {formatCurrency(item.subtotal)}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    {/* Total Amount */}
                                    <div className="flex items-center justify-between rounded-lg border border-orange-200 bg-orange-50 p-5 dark:border-orange-900 dark:bg-orange-500/5">
                                        <span className="font-medium text-gray-700 dark:text-gray-300">
                                            Total Return Amount
                                        </span>

                                        <span className="text-xl font-bold text-orange-600 dark:text-orange-400">
                                            {formatCurrency(selectedReturn.total_amount)}
                                        </span>
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}