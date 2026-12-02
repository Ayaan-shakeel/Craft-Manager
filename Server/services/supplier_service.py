from sqlalchemy.orm import Session
from fastapi import HTTPException

from model.supplier_model import Supplier
from schema.supplier_schema import SupplierCreate, SupplierUpdate
from sqlalchemy import func
from model.purchase_model import Purchase
from model.purchase_item_model import PurchaseItem
from model.inventory_model import Inventory


# Create Supplier
def create_supplier(
    db: Session,
    supplier_data: SupplierCreate,
    current_user
):
    new_supplier = Supplier(
        **supplier_data.model_dump(),
        user_id=current_user.id
    )

    db.add(new_supplier)
    db.commit()
    db.refresh(new_supplier)

    return new_supplier


# Get All Suppliers
def get_suppliers(db: Session, current_user):

    suppliers = db.query(Supplier).filter(
        Supplier.user_id == current_user.id
    ).order_by(
        Supplier.created_at.desc()
    ).all()

    return suppliers


# Get Single Supplier
def get_single_supplier(
    db: Session,
    supplier_id: int,
    current_user
):
    supplier = db.query(Supplier).filter(
        Supplier.id == supplier_id,
        Supplier.user_id == current_user.id
    ).first()

    if supplier is None:
        raise HTTPException(
            status_code=404,
            detail="Supplier not found"
        )

    return supplier


# Update Supplier
def update_supplier(
    db: Session,
    supplier_id: int,
    supplier_data: SupplierUpdate,
    current_user
):
    supplier = get_single_supplier(db, supplier_id, current_user)

    update_data = supplier_data.model_dump()

    for key, value in update_data.items():
        setattr(supplier, key, value)

    db.commit()
    db.refresh(supplier)

    return supplier


# Delete Supplier
def delete_supplier(
    db: Session,
    supplier_id: int,
    current_user
):
    supplier = get_single_supplier(db, supplier_id, current_user)

    db.delete(supplier)
    db.commit()

    return {"message": "Supplier deleted successfully"}

# Supplier Performance Analytics
def get_supplier_performance_analytics(
    db: Session,
    current_user
):
    suppliers = db.query(
        Supplier.id.label("supplier_id"),
        Supplier.supplier_name,
        func.count(Purchase.id.distinct()).label("purchase_count"),
        func.coalesce(
            func.sum(Purchase.total_amount),
            0
        ).label("total_spending")
    ).outerjoin(
        Purchase,
        (Purchase.supplier_id == Supplier.id) &
        (Purchase.user_id == current_user.id)
    ).filter(
        Supplier.user_id == current_user.id
    ).group_by(
        Supplier.id,
        Supplier.supplier_name
    ).order_by(
        func.coalesce(func.sum(Purchase.total_amount), 0).desc()
    ).all()

    total_suppliers = len(suppliers)

    total_spending = sum(
        float(supplier.total_spending)
        for supplier in suppliers
    )

    total_purchases = sum(
        supplier.purchase_count
        for supplier in suppliers
    )

    return {
        "total_suppliers": total_suppliers,
        "total_spending": total_spending,
        "total_purchases": total_purchases,
        "average_purchase_value": (
            total_spending / total_purchases
            if total_purchases > 0 else 0
        ),
        "suppliers": [
            {
                "supplier_id": supplier.supplier_id,
                "supplier_name": supplier.supplier_name,
                "purchase_count": supplier.purchase_count,
                "total_spending": float(supplier.total_spending)
            }
            for supplier in suppliers
        ]
    }