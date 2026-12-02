"use client";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from "recharts";

import { MonthlySpending } from "@/types/purchaseAnalytics";
import { ChartColumnIncreasing } from "lucide-react";

interface PurchaseSpendingChartProps {
    data: MonthlySpending[];
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(value);
};

export default function PurchaseSpendingChart({
    data,
}: PurchaseSpendingChartProps) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
            <div className="mb-6 flex items-center gap-3">
                <div className="rounded-lg bg-green-100 p-2 dark:bg-green-500/10">
                    <ChartColumnIncreasing className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>

                <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Monthly Spending
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Your purchase expenses over time
                    </p>
                </div>
            </div>

            {data.length === 0 ? (
                <p className="py-16 text-center text-sm text-gray-500">
                    No monthly spending data available.
                </p>
            ) : (
                <div className="h-[320px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={data}
                            margin={{
                                top: 10,
                                right: 20,
                                left: 10,
                                bottom: 5,
                            }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                                stroke="#9ca3af"
                                opacity={0.3}
                            />

                            <XAxis
                                dataKey="month"
                                tick={{ fill: "#9ca3af", fontSize: 12 }}
                                axisLine={false}
                                tickLine={false}
                            />

                            <YAxis
                                tickFormatter={(value) =>
                                    `₹${Number(value).toLocaleString("en-IN")}`
                                }
                                tick={{ fill: "#9ca3af", fontSize: 12 }}
                                axisLine={false}
                                tickLine={false}
                                width={85}
                            />

                            <Tooltip
                                formatter={(value) => [
                                    formatCurrency(Number(value)),
                                    "Spending",
                                ]}
                                contentStyle={{
                                    borderRadius: "10px",
                                    border: "1px solid #e5e7eb",
                                }}
                            />

                            <Bar
                                dataKey="spending"
                                fill="#16a34a"
                                radius={[6, 6, 0, 0]}
                                maxBarSize={55}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
}