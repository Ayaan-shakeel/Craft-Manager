from pydantic import BaseModel, Field
from typing import List


class PurchaseReturnItemCreate(BaseModel):
    purchase_item_id: int = Field(gt=0)
    quantity: int = Field(gt=0)


class PurchaseReturnCreate(BaseModel):
    purchase_id: int = Field(gt=0)
    reason: str = Field(min_length=3, max_length=1000)
    items: List[PurchaseReturnItemCreate] = Field(min_length=1)


class PurchaseReturnItemResponse(BaseModel):
    id: int
    return_id: int
    purchase_item_id: int
    inventory_id: int
    quantity: int
    unit_cost: float
    subtotal: float

    class Config:
        from_attributes = True


class PurchaseReturnResponse(BaseModel):
    id: int
    return_number: str
    purchase_id: int
    user_id: int
    total_amount: float
    reason: str
    status: str
    created_at: object

    class Config:
        from_attributes = True