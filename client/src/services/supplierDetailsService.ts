import api from "@/lib/api";
import { SupplierDetails } from "@/types/supplierDetails";

export const getSupplierDetails = async (
    supplierId: number
): Promise<SupplierDetails> => {
    const response = await api.get(
        `/api/suppliers/${supplierId}/details`
    );

    return response.data.details;
};