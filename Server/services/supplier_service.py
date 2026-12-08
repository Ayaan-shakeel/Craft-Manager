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

    # Get Individual Supplier Details
def get_supplier_details(
    db: Session,
    supplier_id: int,
    current_user
):
    # 1. Get supplier
    supplier = get_single_supplier(
        db,
        supplier_id,
        current_user
    )

    # 2. Get purchase statistics
    purchase_stats = db.query(
        func.count(Purchase.id).label("total_purchases"),
        func.coalesce(
            func.sum(Purchase.total_amount), 0
        ).label("total_spending")
    ).filter(
        Purchase.supplier_id == supplier_id,
        Purchase.user_id == current_user.id,
        Purchase.status != "cancelled"
    ).first()

    total_purchases = purchase_stats.total_purchases or 0
    total_spending = float(purchase_stats.total_spending or 0)

    average_purchase_value = (
        total_spending / total_purchases
        if total_purchases > 0 else 0
    )

    # 3. Get Monthly Spending Trends
    monthly_spending = db.query(
        func.date_trunc(
            "month",
            Purchase.created_at
        ).label("month"),
        func.sum(
            Purchase.total_amount
        ).label("total_spending"),
        func.count(
            Purchase.id
        ).label("purchase_count")
    ).filter(
        Purchase.supplier_id == supplier_id,
        Purchase.user_id == current_user.id,
        Purchase.status != "cancelled"
    ).group_by(
        func.date_trunc("month", Purchase.created_at)
    ).order_by(
        func.date_trunc("month", Purchase.created_at).asc()
    ).all()
    # 4. Get purchase history
    purchases = db.query(Purchase).filter(
        Purchase.supplier_id == supplier_id,
        Purchase.user_id == current_user.id
    ).order_by(
        Purchase.created_at.desc()
    ).all()

    # 5. Get purchased products
    purchase_items = db.query(
        PurchaseItem.id.label("purchase_item_id"),
        PurchaseItem.purchase_id,
        Purchase.purchase_number,
        Inventory.id.label("inventory_id"),
        Inventory.product_name,
        PurchaseItem.quantity,
        PurchaseItem.unit_cost,
        PurchaseItem.subtotal,
        Purchase.created_at
    ).join(
        Purchase,
        Purchase.id == PurchaseItem.purchase_id
    ).join(
        Inventory,
        Inventory.id == PurchaseItem.inventory_id
    ).filter(
        Purchase.supplier_id == supplier_id,
        Purchase.user_id == current_user.id,
        Purchase.status != "cancelled",
        Inventory.user_id == current_user.id
    ).order_by(
        Purchase.created_at.desc()
    ).all()

    # 6. Return complete supplier details
    return {
        "supplier": {
            "id": supplier.id,
            "supplier_name": supplier.supplier_name,
            "contact_person": supplier.contact_person,
            "phone": supplier.phone,
            "email": supplier.email,
            "address": supplier.address,
            "notes": supplier.notes,
            "created_at": supplier.created_at
        },

        "statistics": {
            "total_purchases": total_purchases,
            "total_spending": total_spending,
            "average_purchase_value": average_purchase_value
       },

        "monthly_spending": [
             {
             "month": item.month.strftime("%Y-%m"),
             "total_spending": float(item.total_spending or 0),
             "purchase_count": item.purchase_count
             }
             for item in monthly_spending
       ],
        "purchase_history": [
            {
                "id": purchase.id,
                "purchase_number": purchase.purchase_number,
                "total_amount": float(purchase.total_amount or 0),
                "status": purchase.status,
                "created_at": purchase.created_at
            }
            for purchase in purchases
        ],

        "purchased_products": [
            {
                "purchase_item_id": item.purchase_item_id,
                "purchase_id": item.purchase_id,
                "purchase_number": item.purchase_number,
                "inventory_id": item.inventory_id,
                "product_name": item.product_name,
                "quantity": item.quantity,
                "unit_cost": float(item.unit_cost),
                "subtotal": float(item.subtotal),
                "created_at": item.created_at
            }
            for item in purchase_items
        ]
    }