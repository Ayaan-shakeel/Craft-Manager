export interface PurchaseReturnItem {
    id: number;
    return_id: number;
    purchase_item_id: number;
    inventory_id: number;
    product_name: string;
    sku: string | null;
    quantity: number;
    unit_cost: number;
    subtotal: number;
}

export interface PurchaseReturn {
    id: number;
    return_number: string;
    purchase_id: number;
    user_id: number;
    total_amount: number;
    reason: string;
    status: string;
    created_at: string;
}

export interface PurchaseReturnCreateItem {
    purchase_item_id: number;
    quantity: number;
}

export interface PurchaseReturnFormData {
    purchase_id: number;
    reason: string;
    items: PurchaseReturnCreateItem[];
}

export interface PurchaseReturnDetail extends PurchaseReturn {
    items: PurchaseReturnItem[];
}