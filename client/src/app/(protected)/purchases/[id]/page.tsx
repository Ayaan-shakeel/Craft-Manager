"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
    ArrowLeft,
    ShoppingCart,
    CalendarDays,
    Truck,
    Package,
} from "lucide-react";

import {
    PurchaseDetail,
} from "@/types/purchase";

import {
    getSinglePurchase,
    getPurchaseItems,
} from "@/services/purchaseService";

import { Inventory } from "@/types/inventory";
import { getInventory } from "@/services/inventoryService";
import { Supplier } from "@/types/supplier";
import { getSuppliers } from "@/services/supplierService";

export default function PurchaseDetailsPage() {

    const params = useParams();
    const router = useRouter();

    const purchaseId = Number(params.id);
    const [inventory, setInventory] = useState<Inventory[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);

    const [purchase, setPurchase] = useState<PurchaseDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchPurchaseDetails = async () => {

            try {

                setLoading(true);
                setError("");

                const [purchaseData, purchaseItems] = await Promise.all([
                    getSinglePurchase(purchaseId),
                    getPurchaseItems(purchaseId),
                ]);

                const inventoryData = await getInventory({
                    page: 1,
                    limit: 100,
                });

                const supplierData = await getSuppliers();

                setSuppliers(supplierData);

                setInventory(inventoryData.inventory);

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
                            Supplier
                        </p>

                        {(() => {
                            const supplier = suppliers.find(
                                (item) => item.id === purchase.supplier_id
                            );

                            return (
                                <div className="mt-1 space-y-1">
                                    <p className="flex items-center gap-2 font-semibold text-slate-800">
                                        <Truck size={16} />
                                        {supplier?.supplier_name || `Supplier #${purchase.supplier_id}`}
                                    </p>

                                    {supplier?.contact_person && (
                                        <p className="text-sm text-slate-500">
                                            Contact: {supplier.contact_person}
                                        </p>
                                    )}

                                    {supplier?.phone && (
                                        <p className="text-sm text-slate-500">
                                            Phone: {supplier.phone}
                                        </p>
                                    )}

                                    {supplier?.email && (
                                        <p className="text-sm text-slate-500">
                                            Email: {supplier.email}
                                        </p>
                                    )}

                                    {supplier?.address && (
                                        <p className="text-sm text-slate-500">
                                            Address: {supplier.address}
                                        </p>
                                    )}
                                </div>
                            );
                        })()}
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
<<<<<<< HEAD
            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
=======
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
>>>>>>> 595a2e6 (Day 171 : Updated Purchases Details Page in frontend)

                <div className="border-b border-slate-100 p-5">

                    <div className="flex items-center gap-2">

                        <Package size={22} className="text-blue-600" />

                        <h2 className="text-lg font-bold text-slate-800">
                            Purchased Products
                        </h2>

                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                        {purchase.items.length} items in this purchase.
                    </p>

                </div>

                {purchase.items.length === 0 ? (

                    <div className="p-10 text-center text-slate-500">
                        No purchased products found.
                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full min-w-[600px] text-sm">

                            <thead className="bg-slate-50 text-left text-slate-500">

                                <tr>
                                    <th className="p-4">Product</th>
                                    <th className="p-4">Quantity</th>
                                    <th className="p-4">Unit Cost</th>
                                    <th className="p-4">Subtotal</th>
                                </tr>

                            </thead>

                            <tbody className="divide-y divide-slate-100">

                                {purchase.items.map((item) => (

                                    <tr key={item.id} className="hover:bg-slate-50">
                                        <td className="p-4 font-medium text-slate-800">
                                            {inventory.find(
                                                (product) => product.id === item.inventory_id
                                            )?.product_name || `Product #${item.inventory_id}`}
                                        </td>
                                        <td className="p-4 text-slate-600">
                                            {item.quantity}
                                        </td>

                                        <td className="p-4 text-slate-600">
                                            {formatCurrency(Number(item.unit_cost))}
                                        </td>

                                        <td className="p-4 font-semibold text-slate-800">
                                            {formatCurrency(Number(item.subtotal))}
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