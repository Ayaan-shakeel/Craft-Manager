export interface SupplierPerformance {
    supplier_id: number;
    supplier_name: string;
    purchase_count: number;
    total_spending: number;
}

export interface SupplierAnalytics {
    total_suppliers: number;
    total_spending: number;
    total_purchases: number;
    average_purchase_value: number;
    suppliers: SupplierPerformance[];
}