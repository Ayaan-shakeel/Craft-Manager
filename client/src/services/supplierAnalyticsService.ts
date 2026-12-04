import api from "@/lib/api";
import { SupplierAnalytics } from "@/types/supplierAnalytics";

export const getSupplierAnalytics = async (): Promise<SupplierAnalytics> => {
    const response = await api.get("/api/suppliers/analytics");

    return response.data.analytics;
};