import api from "@/lib/api";
import { InventoryResponse, InventoryQuery, StockMovement } from "@/types/inventory";

export const getInventory = async (
    params: InventoryQuery = {}
): Promise<InventoryResponse> => {
    try {
        const response = await api.get("/api/inventory", {
            params,
        });

        return response.data;
    } catch (error) {
        console.error("Inventory fetching failed:", error);
        throw error;
    }
};
export const createInventory=async(data:{
    product_name:string
    quantity:number
    cost_price:number
    selling_price:number
    sku:string
    category:string,
    // stock_status:string
})=>{ 
    try{
        const response=await api.post("/api/inventory",data)
        return response.data
    }catch(error){
        console.error("Error while creating create Inventory")
        throw error
    }
}

export const getSingleInventory=async(id:string | number)=>{
    try{
        const response=await api.get(`/api/inventory/${id}`)
        return response.data
    }catch(error){
        console.error("Error while fetching single inventory",error)
        throw error
    }
}
export const updateInventory=async(id:string | number,
    data:{
    product_name:string
    quantity:number
    cost_price:number
    selling_price:number
    sku:string
    category:string,
    }
)=>{
    try{
        const response=await api.put(`/api/inventory/${id}`,data)
        return response.data
    }catch(error){
        console.error("Error while updating order ",error)
        throw error
    }
    
}

export const deleteInventory = async (id: string | number) => {
    try{
        const response = await api.delete(`/api/inventory/${id}`)
        return response.data

    }catch(error){
        console.error("Error while detecting Inventory ", error)
        throw error
    }
}

export const exportInventory=async()=>{
    try{
        const response=await api.get('/api/inventory/export',{
            responseType:"blob",
        });
        return response.data;
    }catch(error){
        console.error("Error while exporting Inventory ",error)
    }
 }

 export const getStockMovements = async (
    inventoryId: string | number
): Promise<StockMovement[]> => {
    try {
        const response = await api.get(
            `/api/inventory/${inventoryId}/stock-movements`
        );

        return response.data;

    } catch (error) {
        console.error("Error while fetching stock movements:", error);
        throw error;
    }
};