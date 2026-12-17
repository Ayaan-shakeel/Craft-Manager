"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
    ArrowLeft,
    ShoppingCart,
    CalendarDays,
    Truck,
    Package,
    XCircle,
    AlertTriangle,
} from "lucide-react";
import {
    PurchaseDetail,
} from "@/types/purchase";

import {
    getSinglePurchase,
    getPurchaseItems,
    cancelPurchase,
} from "@/services/purchaseService";
export default function PurchaseDetailsPage() {

    const params = useParams();
    const router = useRouter();

    const purchaseId = Number(params.id);

    const [purchase, setPurchase] = useState<PurchaseDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showCancelDialog, setShowCancelDialog] = useState(false);
    const [cancelling, setCancelling] = useState(false);
    const [cancelError, setCancelError] = useState("");

    useEffect(() => {

        const fetchPurchaseDetails = async () => {

            try {

                setLoading(true);
                setError("");

                const [purchaseData, purchaseItems] = await Promise.all([
                    getSinglePurchase(purchaseId),
                    getPurchaseItems(purchaseId),
                ]);

                setPurchase({
                    ...purchaseData,
                    items: purchaseItems,
                });

            } catch (error) {

                console.error("Failed to fetch purchase details:", error);
                setError("Failed to load purchase details.");

            } finally {

                setLoading(false);

            }
        };

        if (Number.isInteger(purchaseId) && purchaseId > 0) {
            fetchPurchaseDetails();
        } else {
            setError("Invalid purchase ID.");
            setLoading(false);
        }

    }, [purchaseId]);

    const formatCurrency = (amount: number) => {

        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount);

    };

    const formatDate = (date: string) => {

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });

    };

    const handleCancelPurchase = async () => {
        try {
            setCancelling(true);
            setCancelError("");

            await cancelPurchase(purchaseId);

            const [purchaseData, purchaseItems] = await Promise.all([
                getSinglePurchase(purchaseId),
                getPurchaseItems(purchaseId),
            ]);

            setPurchase({
                ...purchaseData,
                items: purchaseItems,
            });

            setShowCancelDialog(false);

        } catch (error: any) {
            console.error("Failed to cancel purchase:", error);

            setCancelError(
                error.response?.data?.detail ||
                "Failed to cancel purchase. Please try again."
            );

        } finally {
            setCancelling(false);
        }
    };

    if (loading) {
        return (
            <div className="p-10 text-center text-slate-500">
                Loading purchase details...
            </div>
        );
    }

    if (error || !purchase) {
        return (
            <div className="space-y-4 p-6">

                <button
                    onClick={() => router.push("/purchases")}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                >
                    <ArrowLeft size={18} />
                    Back to Purchases
                </button>

                <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-600">
                    {error || "Purchase not found."}
                </div>

            </div>
        );
    }

    return (

        <div className="space-y-6 pb-8">

            {/* Page Header */}
            <div>

                <button
                    onClick={() => router.push("/purchases")}
                    className="mb-4 flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                    <ArrowLeft size={18} />
                    Back to Purchases
                </button>

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                    <div className="flex items-center gap-3">

                        <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                            <ShoppingCart size={26} />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold text-slate-800">
                                Purchase Details
                            </h1>

                            <p className="mt-1 text-sm text-slate-500">
                                {purchase.purchase_number}
                            </p>
                        </div>

                    </div>

                    {purchase.status === "received" && (
                        <button
                            onClick={() => {
                                setCancelError("");
                                setShowCancelDialog(true);
                            }}
                            className="flex items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                        >
                            <XCircle size={18} />
                            Cancel Purchase
                        </button>
                    )}

                    {purchase.status === "cancelled" && (
                        <span className="rounded-lg bg-red-100 px-4 py-2.5 text-sm font-semibold text-red-700">
                            Purchase Cancelled
                        </span>
                    )}

                </div>
            </div>

            {/* Purchase Information */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                <h2 className="mb-5 text-lg font-bold text-slate-800">
                    Purchase Information
                </h2>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                    <div>
                        <p className="text-xs text-slate-400">
                            Purchase Number
                        </p>

                        <p className="mt-1 font-semibold text-slate-800">
                            {purchase.purchase_number}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-400">
                            Supplier ID
                        </p>

                        <p className="mt-1 flex items-center gap-2 font-semibold text-slate-800">
                            <Truck size={16} />
                            {purchase.supplier_id}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-400">
                            Purchase Date
                        </p>

                        <p className="mt-1 flex items-center gap-2 font-semibold text-slate-800">
                            <CalendarDays size={16} />
                            {formatDate(purchase.created_at)}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-400">
                            Status
                        </p>

                        <p className="mt-1 font-semibold capitalize text-green-600">
                            {purchase.status}
                        </p>
                    </div>

                </div>

            </div>

            {/* Purchased Products */}
            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">

                <div className="mb-5 flex items-center gap-2">

                    <Package size={22} className="text-blue-600" />

                    <h2 className="text-lg font-bold text-slate-800">
                        Purchased Products
                    </h2>

                </div>

                <p className="text-sm text-slate-500">
                    {purchase.items.length} products in this purchase.
                </p>

            </div>

            {/* Purchase Summary */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                {/* Summary Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                    <h2 className="mb-5 text-lg font-bold text-slate-800">
                        Purchase Summary
                    </h2>

                    <div className="space-y-4">

                        <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-500">
                                Total Products
                            </span>

                            <span className="font-semibold text-slate-800">
                                {purchase.items.length}
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-500">
                                Total Quantity
                            </span>

                            <span className="font-semibold text-slate-800">
                                {purchase.items.reduce(
                                    (total, item) => total + item.quantity,
                                    0
                                )}
                            </span>
                        </div>

                        <div className="border-t border-slate-100 pt-4">

                            <div className="flex items-center justify-between">
                                <span className="font-semibold text-slate-700">
                                    Total Amount
                                </span>

                                <span className="text-xl font-bold text-blue-600">
                                    {formatCurrency(Number(purchase.total_amount))}
                                </span>
                            </div>

                        </div>

                    </div>

                </div>

                {/* Purchase Notes */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                    <h2 className="mb-5 text-lg font-bold text-slate-800">
                        Purchase Notes
                    </h2>

                    {purchase.notes ? (

                        <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
                            {purchase.notes}
                        </p>

                    ) : (

                        <p className="text-sm italic text-slate-400">
                            No notes available for this purchase.
                        </p>

                    )}

                </div>

            </div>

            {showCancelDialog && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-4 flex items-center gap-3">

                <div className="rounded-full bg-red-100 p-3 text-red-600">
                    <AlertTriangle size={22} />
                </div>

                <h2 className="text-xl font-bold text-slate-800">
                    Cancel Purchase?
                </h2>

            </div>

            <p className="text-sm leading-6 text-slate-600">
                Are you sure you want to cancel this purchase?
                The purchased quantities will be restored to inventory,
                and this purchase will be marked as cancelled.
            </p>

            {cancelError && (
                <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {cancelError}
                </div>
            )}

            <div className="mt-6 flex justify-end gap-3">

                <button
                    onClick={() => setShowCancelDialog(false)}
                    disabled={cancelling}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                    Keep Purchase
                </button>

                <button
                    onClick={handleCancelPurchase}
                    disabled={cancelling}
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {cancelling ? "Cancelling..." : "Yes, Cancel Purchase"}
                </button>

            </div>

        </div>

    </div>
)}
        </div>
    );
}