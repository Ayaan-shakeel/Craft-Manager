"use client";

import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from "recharts";

import { MonthlySupplierSpending } from "@/types/supplierDetails";

interface MonthlySpendingChartProps {
    data: MonthlySupplierSpending[];
}

export default function MonthlySpendingChart({
    data,
}: MonthlySpendingChartProps) {

    const formattedData = data.map((item) => ({
        ...item,
        month: new Date(`${item.month}-01`).toLocaleDateString(
            "en-IN",
            {
                month: "short",
                year: "numeric",
            }
        ),
    }));

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">

            <div className="mb-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Monthly Spending Trends
                </h2>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Track how much you spend with this supplier each month.
                </p>
            </div>

            {data.length === 0 ? (
                <div className="flex h-72 items-center justify-center text-sm text-gray-500">
                    No monthly spending data available.
                </div>
            ) : (
                <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={formattedData}>

                        <defs>
                            <linearGradient
                                id="spendingGradient"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop
                                    offset="5%"
                                    stopColor="#6366f1"
                                    stopOpacity={0.3}
                                />
                                <stop
                                    offset="95%"
                                    stopColor="#6366f1"
                                    stopOpacity={0}
                                />
                            </linearGradient>
                        </defs>

                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="month"
                            tick={{ fontSize: 12 }}
                        />

                        <YAxis
                            tick={{ fontSize: 12 }}
                            tickFormatter={(value) => `₹${value}`}
                        />

                        <Tooltip
                            formatter={(value) => [
                                `₹${Number(value).toLocaleString("en-IN")}`,
                                "Spending",
                            ]}
                        />

                        <Area
                            type="monotone"
                            dataKey="total_spending"
                            stroke="#6366f1"
                            strokeWidth={2}
                            fill="url(#spendingGradient)"
                        />

                    </AreaChart>
                </ResponsiveContainer>
            )}

        </div>
    );
}