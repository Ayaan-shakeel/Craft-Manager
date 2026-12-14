"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
    ArrowLeft,
    Truck,
    Phone,
    Mail,
    MapPin,
    ShoppingCart,
    Wallet,
    TrendingUp,
    Package,
    CalendarDays,
} from "lucide-react";

import {
    SupplierDetails as SupplierDetailsType,
} from "@/types/supplierDetails";

import { getSupplierDetails } from "@/services/supplierDetailsService";
import MonthlySpendingChart from "@/components/suppliers/MonthlySpendingChart";

export default function SupplierDetailsPage() {

    const params = useParams();
    const router = useRouter();

    const supplierId = Number(params.id);

    const [details, setDetails] = useState<SupplierDetailsType | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchDetails = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getSupplierDetails(supplierId);

                setDetails(data);

            } catch (error) {
                console.error("Failed to fetch supplier details:", error);
                setError("Failed to load supplier details.");

            } finally {
                setLoading(false);
            }
        };

        if (Number.isInteger(supplierId) && supplierId > 0) {
            fetchDetails();
        } else {
            setError("Invalid supplier ID.");
            setLoading(false);
        }

    }, [supplierId]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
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
                Loading supplier details...
            </div>
        );
    }

    if (error || !details) {
        return (
            <div className="space-y-4 p-6">

                <button
                    onClick={() => router.push("/suppliers")}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                >
                    <ArrowLeft size={18} />
                    Back to Suppliers
                </button>

                <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-600">
                    {error || "Supplier not found."}
                </div>

            </div>
        );
    }

    const { supplier, statistics, purchase_history, purchased_products, monthly_spending } = details;

    return (
        <div className="space-y-6 pb-8">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div>
                    <button
                        onClick={() => router.push("/suppliers")}
                        className="mb-4 flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                        <ArrowLeft size={18} />
                        Back to Suppliers
                    </button>

                    <div className="flex items-center gap-3">

                        <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                            <Truck size={26} />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold text-slate-800">
                                {supplier.supplier_name}
                            </h1>

                            <p className="mt-1 text-sm text-slate-500">
                                Supplier Details & Purchase History
                            </p>
                        </div>

                    </div>
                </div>

            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">Total Purchases</p>
                        <ShoppingCart className="text-blue-600" size={22} />
                    </div>

                    <h2 className="mt-3 text-2xl font-bold text-slate-800">
                        {statistics.total_purchases}
                    </h2>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">Total Spending</p>
                        <Wallet className="text-green-600" size={22} />
                    </div>

                    <h2 className="mt-3 text-2xl font-bold text-slate-800">
                        {formatCurrency(statistics.total_spending)}
                    </h2>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">Average Purchase</p>
                        <TrendingUp className="text-purple-600" size={22} />
                    </div>

                    <h2 className="mt-3 text-2xl font-bold text-slate-800">
                        {formatCurrency(statistics.average_purchase_value)}
                    </h2>
                </div>

            </div>

            {/* Monthly Spending Trends */}
            <MonthlySpendingChart data={monthly_spending} />

            {/* Supplier Information */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                <h2 className="mb-5 text-lg font-bold text-slate-800">
                    Supplier Information
                </h2>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                    <div>
                        <p className="text-xs text-slate-400">Contact Person</p>
                        <p className="mt-1 font-medium text-slate-700">
                            {supplier.contact_person || "Not provided"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-400">Phone</p>
                        <p className="mt-1 flex items-center gap-2 font-medium text-slate-700">
                            <Phone size={15} />
                            {supplier.phone || "Not provided"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-400">Email</p>
                        <p className="mt-1 flex items-center gap-2 font-medium text-slate-700">
                            <Mail size={15} />
                            {supplier.email || "Not provided"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-400">Address</p>
                        <p className="mt-1 flex items-center gap-2 font-medium text-slate-700">
                            <MapPin size={15} />
                            {supplier.address || "Not provided"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-400">Registered On</p>
                        <p className="mt-1 flex items-center gap-2 font-medium text-slate-700">
                            <CalendarDays size={15} />
                            {formatDate(supplier.created_at)}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-400">Notes</p>
                        <p className="mt-1 font-medium text-slate-700">
                            {supplier.notes || "No notes"}
                        </p>
                    </div>

                </div>

            </div>

            {/* Purchase History */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

                <div className="border-b border-slate-100 p-5">
                    <h2 className="text-lg font-bold text-slate-800">
                        Purchase History
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        All purchases made from this supplier.
                    </p>
                </div>

                {purchase_history.length === 0 ? (

                    <div className="p-10 text-center text-slate-500">
                        No purchases found for this supplier.
                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-sm">

                            <thead className="bg-slate-50 text-left text-slate-500">
                                <tr>
                                    <th className="p-4">Purchase Number</th>
                                    <th className="p-4">Date</th>
                                    <th className="p-4">Amount</th>
                                    <th className="p-4">Status</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">

                                {purchase_history.map((purchase) => (

                                    <tr key={purchase.id} className="hover:bg-slate-50">

                                        <td className="p-4">
                                            <button
                                                onClick={() => router.push(`/purchases/${purchase.id}`)}
                                                className="font-semibold text-blue-600 transition hover:text-blue-800 hover:underline"
                                            >
                                                {purchase.purchase_number}
                                            </button>
                                        </td>
                                        <td className="p-4 text-slate-600">
                                            {formatDate(purchase.created_at)}
                                        </td>

                                        <td className="p-4 font-medium text-slate-800">
                                            {formatCurrency(purchase.total_amount)}
                                        </td>

                                        <td className="p-4">
                                            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold capitalize text-green-700">
                                                {purchase.status}
                                            </span>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            {/* Purchased Products */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

                <div className="border-b border-slate-100 p-5">

                    <div className="flex items-center gap-2">
                        <Package className="text-blue-600" size={22} />

                        <h2 className="text-lg font-bold text-slate-800">
                            Purchased Products
                        </h2>
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                        Products purchased from this supplier.
                    </p>

                </div>

                {purchased_products.length === 0 ? (

                    <div className="p-10 text-center text-slate-500">
                        No purchased products found.
                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-sm">

                            <thead className="bg-slate-50 text-left text-slate-500">
                                <tr>
                                    <th className="p-4">Product</th>
                                    <th className="p-4">Purchase Number</th>
                                    <th className="p-4">Quantity</th>
                                    <th className="p-4">Unit Cost</th>
                                    <th className="p-4">Subtotal</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">

                                {purchased_products.map((product) => (

                                    <tr
                                        key={product.purchase_item_id}
                                        className="hover:bg-slate-50"
                                    >

                                        <td className="p-4 font-medium text-slate-800">
                                            {product.product_name}
                                        </td>

                                        <td className="p-4 text-slate-600">
                                            {product.purchase_number}
                                        </td>

                                        <td className="p-4 text-slate-600">
                                            {product.quantity}
                                        </td>

                                        <td className="p-4 text-slate-600">
                                            {formatCurrency(product.unit_cost)}
                                        </td>

                                        <td className="p-4 font-medium text-slate-800">
                                            {formatCurrency(product.subtotal)}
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