from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy import func, extract
from fastapi import HTTPException
from decimal import Decimal
from uuid import uuid4

from model.purchase_model import Purchase
from model.purchase_item_model import PurchaseItem
from model.purchase_return_model import PurchaseReturn
from model.purchase_return_item_model import PurchaseReturnItem
from model.inventory_model import Inventory

from schema.purchase_return_schema import PurchaseReturnCreate

from services.stock_movement_service import record_stock_movement


def create_purchase_return(
    db: Session,
    return_data: PurchaseReturnCreate,
    current_user
):

    try:

        # 1. Validate purchase ownership and lock purchase
        purchase = db.query(Purchase).filter(
            Purchase.id == return_data.purchase_id,
            Purchase.user_id == current_user.id
        ).with_for_update().first()

        if purchase is None:
            raise HTTPException(
                status_code=404,
                detail="Purchase not found"
            )

        # 2. Prevent returns for cancelled purchases
        if purchase.status != "received":
            raise HTTPException(
                status_code=400,
                detail="Only received purchases can be returned"
            )

        if not return_data.reason.strip():
            raise HTTPException(
                status_code=400,
                detail="Return reason cannot be empty"
            )

        # 3. Prevent duplicate purchase items in one return
        purchase_item_ids = [
            item.purchase_item_id
            for item in return_data.items
        ]

        if len(purchase_item_ids) != len(set(purchase_item_ids)):
            raise HTTPException(
                status_code=400,
                detail="Duplicate purchase items are not allowed"
            )

        # 4. Create return record
        new_return = PurchaseReturn(
            return_number=f"RET-{uuid4().hex[:10].upper()}",
            purchase_id=purchase.id,
            user_id=current_user.id,
            total_amount=Decimal("0.00"),
            reason=return_data.reason.strip(),
            status="completed"
        )

        db.add(new_return)
        db.flush()

        total_amount = Decimal("0.00")

        # 5. Process returned products
        for item_data in return_data.items:

            if item_data.quantity <= 0:
                raise HTTPException(
                    status_code=400,
                    detail="Return quantity must be greater than zero"
                )

            # Verify original purchase item
            purchase_item = db.query(PurchaseItem).filter(
                PurchaseItem.id == item_data.purchase_item_id,
                PurchaseItem.purchase_id == purchase.id
            ).with_for_update().first()

            if purchase_item is None:
                raise HTTPException(
                    status_code=404,
                    detail=f"Purchase item {item_data.purchase_item_id} not found"
                )

            # Calculate previously returned quantity
            previously_returned = db.query(
                func.coalesce(
                    func.sum(PurchaseReturnItem.quantity),
                    0
                )
            ).join(
                PurchaseReturn,
                PurchaseReturn.id == PurchaseReturnItem.return_id
            ).filter(
                PurchaseReturnItem.purchase_item_id == purchase_item.id,
                PurchaseReturn.user_id == current_user.id,
                PurchaseReturn.status == "completed"
            ).scalar()

            remaining_quantity = (
                purchase_item.quantity - int(previously_returned)
            )

            # Validate return quantity
            if item_data.quantity > remaining_quantity:
                raise HTTPException(
                    status_code=400,
                    detail=(
                        f"Cannot return {item_data.quantity} units. "
                        f"Only {remaining_quantity} units can still be returned."
                    )
                )

            # Verify inventory ownership and lock inventory
            inventory = db.query(Inventory).filter(
                Inventory.id == purchase_item.inventory_id,
                Inventory.user_id == current_user.id
            ).with_for_update().first()

            if inventory is None:
                raise HTTPException(
                    status_code=404,
                    detail=f"Inventory item {purchase_item.inventory_id} not found"
                )

            # Prevent negative inventory
            if inventory.quantity < item_data.quantity:
                raise HTTPException(
                    status_code=400,
                    detail=(
                        f"Insufficient stock for {inventory.product_name}. "
                        f"Available stock: {inventory.quantity}"
                    )
                )

            previous_quantity = inventory.quantity

            # Calculate returned amount using original purchase cost
            unit_cost = Decimal(str(purchase_item.unit_cost))

            subtotal = unit_cost * item_data.quantity

            # Deduct returned stock
            inventory.quantity -= item_data.quantity

            # Create return item
            return_item = PurchaseReturnItem(
                return_id=new_return.id,
                purchase_item_id=purchase_item.id,
                inventory_id=inventory.id,
                quantity=item_data.quantity,
                unit_cost=unit_cost,
                subtotal=subtotal
            )

            db.add(return_item)

            # Record stock movement
            record_stock_movement(
                db=db,
                current_user=current_user,
                inventory=inventory,
                movement_type="return",
                previous_quantity=previous_quantity,
                quantity_changed=item_data.quantity,
                reason=(
                    f"Stock deducted from purchase return "
                    f"{new_return.return_number}"
                )
            )

            total_amount += subtotal

        # 6. Update total return amount
        new_return.total_amount = total_amount

        # 7. Commit transaction
        db.commit()

        db.refresh(new_return)

        return new_return

    except HTTPException:
        db.rollback()
        raise

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to create purchase return"
        )


def get_purchase_returns(db: Session, current_user):

    returns = db.query(PurchaseReturn).filter(
        PurchaseReturn.user_id == current_user.id
    ).order_by(
        PurchaseReturn.created_at.desc()
    ).all()

    return returns


def get_single_purchase_return(
    db: Session,
    return_id: int,
    current_user
):

    purchase_return = db.query(PurchaseReturn).filter(
        PurchaseReturn.id == return_id,
        PurchaseReturn.user_id == current_user.id
    ).first()

    if purchase_return is None:
        raise HTTPException(
            status_code=404,
            detail="Purchase return not found"
        )

    return purchase_return


def get_purchase_return_items(
    db: Session,
    return_id: int,
    current_user
):

    purchase_return = get_single_purchase_return(
        db,
        return_id,
        current_user
    )

    items = db.query(
        PurchaseReturnItem,
        Inventory.product_name,
        Inventory.sku
    ).join(
        Inventory,
        Inventory.id == PurchaseReturnItem.inventory_id
    ).filter(
        PurchaseReturnItem.return_id == purchase_return.id
    ).all()

    result = []

    for item, product_name, sku in items:
        result.append({
            "id": item.id,
            "return_id": item.return_id,
            "purchase_item_id": item.purchase_item_id,
            "inventory_id": item.inventory_id,
            "product_name": product_name,
            "sku": sku,
            "quantity": item.quantity,
            "unit_cost": float(item.unit_cost),
            "subtotal": float(item.subtotal)
        })

    return result


def get_returnable_purchase_items(
    db: Session,
    purchase_id: int,
    current_user
):
    # 1. Verify purchase ownership
    purchase = db.query(Purchase).filter(
        Purchase.id == purchase_id,
        Purchase.user_id == current_user.id
    ).first()

    if purchase is None:
        raise HTTPException(
            status_code=404,
            detail="Purchase not found"
        )

    # 2. Only received purchases can be returned
    if purchase.status != "received":
        raise HTTPException(
            status_code=400,
            detail="Only received purchases can be returned"
        )

    # 3. Fetch original purchase items with inventory details
    purchase_items = db.query(
        PurchaseItem,
        Inventory.product_name,
        Inventory.sku
    ).join(
        Inventory,
        Inventory.id == PurchaseItem.inventory_id
    ).filter(
        PurchaseItem.purchase_id == purchase.id,
        Inventory.user_id == current_user.id
    ).all()

    result = []

    for item, product_name, sku in purchase_items:

        # 4. Calculate previously returned quantity
        previously_returned = db.query(
            func.coalesce(
                func.sum(PurchaseReturnItem.quantity),
                0
            )
        ).join(
            PurchaseReturn,
            PurchaseReturn.id == PurchaseReturnItem.return_id
        ).filter(
            PurchaseReturnItem.purchase_item_id == item.id,
            PurchaseReturn.user_id == current_user.id,
            PurchaseReturn.status == "completed"
        ).scalar()

        returned_quantity = int(previously_returned or 0)

        # 5. Calculate remaining quantity
        remaining_quantity = max(
            0,
            item.quantity - returned_quantity
        )

        # 6. Include product information
        result.append({
            "id": item.id,
            "purchase_id": item.purchase_id,
            "inventory_id": item.inventory_id,
            "product_name": product_name,
            "sku": sku,
            "quantity": item.quantity,
            "returned_quantity": returned_quantity,
            "remaining_quantity": remaining_quantity,
            "unit_cost": float(item.unit_cost),
            "subtotal": float(item.subtotal)
        })

    return result


def purchase_return_analytics(db: Session, current_user):

    # 1. Total completed returns
    total_returns = db.query(PurchaseReturn).filter(
        PurchaseReturn.user_id == current_user.id,
        PurchaseReturn.status == "completed"
    ).count()

    # 2. Total returned value
    total_returned_value = (
        db.query(func.sum(PurchaseReturn.total_amount))
        .filter(
            PurchaseReturn.user_id == current_user.id,
            PurchaseReturn.status == "completed"
        )
        .scalar() or 0
    )

    # 3. Average return value
    average_return_value = (
        total_returned_value / total_returns
        if total_returns > 0 else 0
    )

    # 4. Total returned units
    total_returned_units = (
        db.query(func.sum(PurchaseReturnItem.quantity))
        .join(
            PurchaseReturn,
            PurchaseReturn.id == PurchaseReturnItem.return_id
        )
        .filter(
            PurchaseReturn.user_id == current_user.id,
            PurchaseReturn.status == "completed"
        )
        .scalar() or 0
    )

    # 5. Total purchased units
    total_purchased_units = (
        db.query(func.sum(PurchaseItem.quantity))
        .join(
            Purchase,
            Purchase.id == PurchaseItem.purchase_id
        )
        .filter(
            Purchase.user_id == current_user.id,
            Purchase.status == "received"
        )
        .scalar() or 0
    )

    # 6. Total purchase spending
    total_purchase_value = (
        db.query(func.sum(Purchase.total_amount))
        .filter(
            Purchase.user_id == current_user.id,
            Purchase.status == "received"
        )
        .scalar() or 0
    )

    # 7. Return rates
    unit_return_rate = (
        (total_returned_units / total_purchased_units) * 100
        if total_purchased_units > 0 else 0
    )

    value_return_rate = (
        (total_returned_value / total_purchase_value) * 100
        if total_purchase_value > 0 else 0
    )

    # 8. Monthly return trends
    monthly_returns = (
        db.query(
            extract("year", PurchaseReturn.created_at).label("year"),
            extract("month", PurchaseReturn.created_at).label("month"),
            func.count(PurchaseReturn.id).label("return_count"),
            func.sum(PurchaseReturn.total_amount).label("total_amount")
        )
        .filter(
            PurchaseReturn.user_id == current_user.id,
            PurchaseReturn.status == "completed"
        )
        .group_by(
            extract("year", PurchaseReturn.created_at),
            extract("month", PurchaseReturn.created_at)
        )
        .order_by(
            extract("year", PurchaseReturn.created_at),
            extract("month", PurchaseReturn.created_at)
        )
        .all()
    )

    months = [
        "",
        "Jan", "Feb", "Mar", "Apr",
        "May", "Jun", "Jul", "Aug",
        "Sep", "Oct", "Nov", "Dec"
    ]

    monthly_returns = [
        {
            "year": int(row.year),
            "month": months[int(row.month)],
            "return_count": row.return_count,
            "total_amount": float(row.total_amount or 0)
        }
        for row in monthly_returns
    ]

    # 9. Top returned products
    top_returned_products = (
        db.query(
            Inventory.id.label("inventory_id"),
            Inventory.product_name.label("product_name"),
            Inventory.sku.label("sku"),
            func.sum(PurchaseReturnItem.quantity).label("returned_quantity"),
            func.sum(PurchaseReturnItem.subtotal).label("returned_value")
        )
        .join(
            PurchaseReturnItem,
            PurchaseReturnItem.inventory_id == Inventory.id
        )
        .join(
            PurchaseReturn,
            PurchaseReturn.id == PurchaseReturnItem.return_id
        )
        .filter(
            PurchaseReturn.user_id == current_user.id,
            PurchaseReturn.status == "completed",
            Inventory.user_id == current_user.id
        )
        .group_by(
            Inventory.id,
            Inventory.product_name,
            Inventory.sku
        )
        .order_by(
            func.sum(PurchaseReturnItem.quantity).desc()
        )
        .limit(5)
        .all()
    )

    top_returned_products = [
        {
            "inventory_id": row.inventory_id,
            "product_name": row.product_name,
            "sku": row.sku,
            "returned_quantity": int(row.returned_quantity or 0),
            "returned_value": float(row.returned_value or 0)
        }
        for row in top_returned_products
    ]

    # 10. Top return reasons
    top_return_reasons = (
        db.query(
            PurchaseReturn.reason.label("reason"),
            func.count(PurchaseReturn.id).label("return_count"),
            func.sum(PurchaseReturn.total_amount).label("total_amount")
        )
        .filter(
            PurchaseReturn.user_id == current_user.id,
            PurchaseReturn.status == "completed"
        )
        .group_by(PurchaseReturn.reason)
        .order_by(
            func.count(PurchaseReturn.id).desc()
        )
        .limit(5)
        .all()
    )

    top_return_reasons = [
        {
            "reason": row.reason,
            "return_count": row.return_count,
            "total_amount": float(row.total_amount or 0)
        }
        for row in top_return_reasons
    ]

    # 11. Recent returns
    recent_returns = (
        db.query(PurchaseReturn)
        .filter(
            PurchaseReturn.user_id == current_user.id
        )
        .order_by(
            PurchaseReturn.created_at.desc()
        )
        .limit(5)
        .all()
    )

    recent_returns_data = [
        {
            "id": purchase_return.id,
            "return_number": purchase_return.return_number,
            "purchase_id": purchase_return.purchase_id,
            "total_amount": float(purchase_return.total_amount or 0),
            "reason": purchase_return.reason,
            "status": purchase_return.status,
            "created_at": purchase_return.created_at
        }
        for purchase_return in recent_returns
    ]

    return {
        "total_returns": total_returns,
        "total_returned_value": float(total_returned_value),
        "average_return_value": float(average_return_value),
        "total_returned_units": int(total_returned_units),
        "total_purchased_units": int(total_purchased_units),
        "unit_return_rate": float(unit_return_rate),
        "value_return_rate": float(value_return_rate),
        "monthly_returns": monthly_returns,
        "top_returned_products": top_returned_products,
        "top_return_reasons": top_return_reasons,
        "recent_returns": recent_returns_data
    }