import api from "@/lib/api";
import { PurchaseReturnFormData } from "@/types/purchaseReturn";

export const getPurchaseReturns = async () => {
    const response = await api.get("/api/purchase-returns");
    return response.data.returns;
};

export const getSinglePurchaseReturn = async (returnId: number) => {
    const response = await api.get(`/api/purchase-returns/${returnId}`);
    return response.data.purchase_return;
};

export const getPurchaseReturnItems = async (returnId: number) => {
    const response = await api.get(`/api/purchase-returns/${returnId}/items`);
    return response.data.items;
};

export const createPurchaseReturn = async (data: PurchaseReturnFormData) => {
    const response = await api.post("/api/purchase-returns", data);
    return response.data;
}

export const getReturnablePurchaseItems = async (purchaseId: number) => {
    const response = await api.get(
        `/api/purchases/${purchaseId}/returnable-items`
    );

    return response.data.items;
};