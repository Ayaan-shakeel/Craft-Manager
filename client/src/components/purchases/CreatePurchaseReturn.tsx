"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle, Loader2, RotateCcw } from "lucide-react";

import { getPurchases } from "@/services/purchaseService";
import {
    createPurchaseReturn,
    getReturnablePurchaseItems,
} from "@/services/purchaseReturnService";

import { Purchase } from "@/types/purchase";

interface CreatePurchaseReturnProps {
    onSuccess?: () => void;
}

interface ReturnablePurchaseItem {
    id: number;
    purchase_id: number;
    inventory_id: number;
    product_name: string;
    sku: string | null;
    quantity: number;
    returned_quantity: number;
    remaining_quantity: number;
    unit_cost: number;
    subtotal: number;
}

export default function CreatePurchaseReturn({
    onSuccess,
}: CreatePurchaseReturnProps) {
    const [purchases, setPurchases] = useState<Purchase[]>([]);
    const [selectedPurchase, setSelectedPurchase] = useState<number | "">("");
    const [purchaseItems, setPurchaseItems] = useState<ReturnablePurchaseItem[]>([]);
    const [quantities, setQuantities] = useState<Record<number, number>>({});
    const [reason, setReason] = useState("");

    const [loadingPurchases, setLoadingPurchases] = useState(true);
    const [loadingItems, setLoadingItems] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const fetchPurchases = async () => {
            try {
                setLoadingPurchases(true);

                const data = await getPurchases();

                setPurchases(
                    data.filter(
                        (purchase: Purchase) => purchase.status === "received"
                    )
                );
            } catch (err) {
                console.error(err);
                setError("Unable to load purchases.");
            } finally {
                setLoadingPurchases(false);
            }
        };

        fetchPurchases();
    }, []);

    const handlePurchaseChange = async (purchaseId: string) => {
        setSelectedPurchase(purchaseId ? Number(purchaseId) : "");
        setPurchaseItems([]);
        setQuantities({});
        setError("");
        setSuccess("");

        if (!purchaseId) return;

        try {
            setLoadingItems(true);

            const items = await getReturnablePurchaseItems(Number(purchaseId));
            setPurchaseItems(items);
        } catch (err: any) {
            console.error(err);

            setError(
                err.response?.data?.detail ||
                "Unable to load returnable products."
            );
        } finally {
            setLoadingItems(false);
        }
    };

    const handleQuantityChange = (itemId: number, value: string) => {
        const quantity = value === "" ? 0 : Number(value);

        setQuantities((previous) => ({
            ...previous,
            [itemId]: quantity,
        }));

        setError("");
    };

    // Calculate selected quantities and return amount.
    const selectedItems = purchaseItems.filter(
        (item) => (quantities[item.id] || 0) > 0
    );

    const totalReturnQuantity = selectedItems.reduce(
        (total, item) => total + (quantities[item.id] || 0),
        0
    );

    const totalReturnAmount = selectedItems.reduce(
        (total, item) =>
            total + (quantities[item.id] || 0) * Number(item.unit_cost),
        0
    );

    const hasInvalidQuantity = selectedItems.some((item) => {
        const quantity = quantities[item.id];

        return (
            !Number.isInteger(quantity) ||
            quantity <= 0 ||
            quantity > item.remaining_quantity
        );
    });

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!selectedPurchase) {
            setError("Please select a purchase.");
            return;
        }

        if (!reason.trim()) {
            setError("Please enter a return reason.");
            return;
        }

        if (reason.trim().length < 3) {
            setError("Return reason must contain at least 3 characters.");
            return;
        }

        if (selectedItems.length === 0) {
            setError("Please select at least one product quantity to return.");
            return;
        }

        if (hasInvalidQuantity) {
            setError(
                "Please enter valid whole-number quantities within the remaining returnable quantity."
            );
            return;
        }

        try {
            setSubmitting(true);

            await createPurchaseReturn({
                purchase_id: Number(selectedPurchase),
                reason: reason.trim(),
                items: selectedItems.map((item) => ({
                    purchase_item_id: item.id,
                    quantity: quantities[item.id],
                })),
            });

            setSuccess("Purchase return created successfully!");

            setSelectedPurchase("");
            setPurchaseItems([]);
            setQuantities({});
            setReason("");

            onSuccess?.();
        } catch (err: any) {
            console.error(err);

            setError(
                err.response?.data?.detail ||
                "Failed to create purchase return. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-6 flex items-center gap-3">
                <div className="rounded-lg bg-orange-100 p-3 dark:bg-orange-500/10">
                    <RotateCcw
                        className="text-orange-600 dark:text-orange-400"
                        size={22}
                    />
                </div>

                <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Create Purchase Return
                    </h2>

                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Select products and specify the quantities to return.
                    </p>
                </div>
            </div>

            {error && (
                <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {success && (
                <div className="mb-4 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-400">
                    <CheckCircle size={18} />
                    {success}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Purchase Selection */}
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Select Purchase
                    </label>

                    <select
                        value={selectedPurchase}
                        onChange={(e) => handlePurchaseChange(e.target.value)}
                        disabled={loadingPurchases}
                        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-orange-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    >
                        <option value="">
                            {loadingPurchases
                                ? "Loading purchases..."
                                : "Choose a purchase"}
                        </option>

                        {purchases.map((purchase) => (
                            <option key={purchase.id} value={purchase.id}>
                                {purchase.purchase_number}
                            </option>
                        ))}
                    </select>

                    {!loadingPurchases && purchases.length === 0 && (
                        <p className="mt-2 text-xs text-gray-500">
                            No received purchases are available for return.
                        </p>
                    )}
                </div>

                {/* Purchase Items */}
                {selectedPurchase !== "" && (
                    <div>
                        <h3 className="mb-3 font-semibold text-gray-900 dark:text-white">
                            Products
                        </h3>

                        {loadingItems ? (
                            <div className="flex justify-center py-8">
                                <Loader2
                                    className="animate-spin text-orange-500"
                                    size={24}
                                />
                            </div>
                        ) : purchaseItems.length === 0 ? (
                            <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800">
                                No products found in this purchase.
                            </p>
                        ) : (
                            <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                                        <tr>
                                            <th className="px-4 py-3">Product</th>
                                            <th className="px-4 py-3">Purchased</th>
                                            <th className="px-4 py-3">
                                                Previously Returned
                                            </th>
                                            <th className="px-4 py-3">Remaining</th>
                                            <th className="px-4 py-3">Unit Cost</th>
                                            <th className="px-4 py-3">Return Qty</th>
                                            <th className="px-4 py-3">Subtotal</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                                        {purchaseItems.map((item) => {
                                            const quantity =
                                                quantities[item.id] || 0;

                                            const invalid =
                                                quantity > 0 &&
                                                (!Number.isInteger(quantity) ||
                                                    quantity >
                                                    item.remaining_quantity);

                                            const subtotal =
                                                quantity > 0
                                                    ? quantity *
                                                    Number(item.unit_cost)
                                                    : 0;

                                            return (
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
                                                        {item.returned_quantity}
                                                    </td>

                                                    <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">
                                                        {item.remaining_quantity}
                                                    </td>

                                                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                                                        ₹
                                                        {Number(
                                                            item.unit_cost
                                                        ).toFixed(2)}
                                                    </td>

                                                    <td className="px-4 py-3">
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            max={item.remaining_quantity}
                                                            step="1"
                                                            value={
                                                                quantities[
                                                                item.id
                                                                ] ?? ""
                                                            }
                                                            disabled={
                                                                item.remaining_quantity ===
                                                                0
                                                            }
                                                            onChange={(e) =>
                                                                handleQuantityChange(
                                                                    item.id,
                                                                    e.target.value
                                                                )
                                                            }
                                                            placeholder="0"
                                                            className={`w-24 rounded-lg border bg-white px-3 py-2 text-gray-900 outline-none focus:border-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-800 dark:text-white ${invalid
                                                                    ? "border-red-500"
                                                                    : "border-gray-300 dark:border-gray-700"
                                                                }`}
                                                        />

                                                        {invalid && (
                                                            <p className="mt-1 text-xs text-red-500">
                                                                Invalid quantity
                                                            </p>
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                                        ₹{subtotal.toFixed(2)}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Return Summary */}
                        {!loadingItems && purchaseItems.length > 0 && (
                            <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-900 dark:bg-orange-500/5 sm:grid-cols-3">
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Selected Products
                                    </p>
                                    <p className="mt-1 text-xl font-semibold text-gray-900 dark:text-white">
                                        {selectedItems.length}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Total Return Quantity
                                    </p>
                                    <p className="mt-1 text-xl font-semibold text-gray-900 dark:text-white">
                                        {totalReturnQuantity}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Total Return Amount
                                    </p>
                                    <p className="mt-1 text-xl font-bold text-orange-600 dark:text-orange-400">
                                        ₹{totalReturnAmount.toFixed(2)}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Return Reason */}
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Return Reason
                    </label>

                    <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        rows={3}
                        maxLength={1000}
                        placeholder="Explain why these products are being returned..."
                        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-orange-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />

                    <p className="mt-1 text-right text-xs text-gray-500">
                        {reason.length}/1000
                    </p>
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    disabled={
                        submitting ||
                        loadingItems ||
                        loadingPurchases ||
                        hasInvalidQuantity
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-3 font-medium text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                    {submitting ? (
                        <>
                            <Loader2 size={18} className="animate-spin" />
                            Creating Return...
                        </>
                    ) : (
                        <>
                            <RotateCcw size={18} />
                            Create Return
                        </>
                    )}
                </button>
            </form>
        </div>
    );
}