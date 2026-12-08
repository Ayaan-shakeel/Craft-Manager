export interface SupplierDetailsInfo {
    id: number;
    supplier_name: string;
    contact_person: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    notes: string | null;
    created_at: string;
}

export interface SupplierDetailsStatistics {
    total_purchases: number;
    total_spending: number;
    average_purchase_value: number;
}

export interface SupplierPurchase {
    id: number;
    purchase_number: string;
    total_amount: number;
    status: string;
    created_at: string;
}

export interface SupplierPurchasedProduct {
    purchase_item_id: number;
    purchase_id: number;
    purchase_number: string;
    inventory_id: number;
    product_name: string;
    quantity: number;
    unit_cost: number;
    subtotal: number;
    created_at: string;
}

export interface SupplierDetails {
    supplier: SupplierDetailsInfo;
    statistics: SupplierDetailsStatistics;
    purchase_history: SupplierPurchase[];
    purchased_products: SupplierPurchasedProduct[];
    monthly_spending: MonthlySupplierSpending[];
}

export interface MonthlySupplierSpending {
    month: string;
    total_spending: number;
    purchase_count: number;
}