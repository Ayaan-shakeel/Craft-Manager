import { ShoppingCart, IndianRupee, TrendingUp } from "lucide-react";

interface PurchaseAnalyticsStatsProps {
    total_purchases: number;
    total_spending: number;
    average_purchase_value: number;
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(value);
};

export default function PurchaseAnalyticsStats({
    total_purchases,
    total_spending,
    average_purchase_value,
}: PurchaseAnalyticsStatsProps) {

    const stats = [
        {
            title: "Total Purchases",
            value: total_purchases.toString(),
            icon: ShoppingCart,
            description: "All recorded purchases",
        },
        {
            title: "Total Spending",
            value: formatCurrency(total_spending),
            icon: IndianRupee,
            description: "Total amount spent",
        },
        {
            title: "Average Purchase",
            value: formatCurrency(average_purchase_value),
            icon: TrendingUp,
            description: "Average value per purchase",
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                    <div
                        key={stat.title}
                        className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                    {stat.title}
                                </p>

                                <h3 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                                    {stat.value}
                                </h3>
                            </div>

                            <div className="rounded-lg bg-orange-100 p-3 dark:bg-orange-500/10">
                                <Icon className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                            </div>
                        </div>

                        <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                            {stat.description}
                        </p>
                    </div>
                );
            })}
        </div>
    );
}