import { Clock, FileText } from "lucide-react";
import { RecentPurchase } from "@/types/purchaseAnalytics";

interface RecentPurchasesProps {
    purchases: RecentPurchase[];
}

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(value);
};

const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

export default function RecentPurchases({
    purchases,
}: RecentPurchasesProps) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
            <div className="mb-5 flex items-center gap-3">
                <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-500/10">
                    <Clock className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>

                <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Recent Purchases
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Your latest purchase records
                    </p>
                </div>
            </div>

            {purchases.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-500">
                    No recent purchases available.
                </p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-200 text-xs uppercase text-gray-500 dark:border-gray-700">
                                <th className="px-3 py-3 font-medium">Purchase</th>
                                <th className="px-3 py-3 font-medium">Date</th>
                                <th className="px-3 py-3 font-medium">Status</th>
                                <th className="px-3 py-3 text-right font-medium">Amount</th>
                            </tr>
                        </thead>

                        <tbody>
                            {purchases.map((purchase) => (
                                <tr
                                    key={purchase.id}
                                    className="border-b border-gray-100 last:border-0 dark:border-gray-800"
                                >
                                    <td className="px-3 py-4">
                                        <div className="flex items-center gap-2">
                                            <FileText className="h-4 w-4 shrink-0 text-gray-400" />
                                            <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                                {purchase.purchase_number}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                                        {formatDate(purchase.created_at)}
                                    </td>

                                    <td className="px-3 py-4">
                                        <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium capitalize text-green-700 dark:bg-green-500/10 dark:text-green-400">
                                            {purchase.status}
                                        </span>
                                    </td>

                                    <td className="whitespace-nowrap px-3 py-4 text-right text-sm font-semibold text-gray-900 dark:text-white">
                                        {formatCurrency(purchase.total_amount)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}