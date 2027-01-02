from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from database import get_db
from model.user_model import User
from auth import get_current_user

from schema.purchase_return_schema import PurchaseReturnCreate

from services.purchase_return_service import (
    create_purchase_return,
    get_purchase_returns,
    get_single_purchase_return,
    get_purchase_return_items,
    get_returnable_purchase_items,
    purchase_return_analytics
)


router = APIRouter(
    prefix="/api",
    tags=["Purchase Returns"]
)


# Create purchase return
@router.post(
    "/purchase-returns",
    status_code=status.HTTP_201_CREATED
)
def create_new_purchase_return(
    return_data: PurchaseReturnCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    purchase_return = create_purchase_return(
        db,
        return_data,
        current_user
    )

    return {
        "message": "Purchase return created successfully",
        "purchase_return": purchase_return
    }


# Get all purchase returns
@router.get("/purchase-returns")
def get_all_purchase_returns(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    returns = get_purchase_returns(db, current_user)

    return {
        "returns": returns
    }


# Purchase return analytics
@router.get("/purchase-returns/analytics")
def get_purchase_return_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    analytics = purchase_return_analytics(
        db,
        current_user
    )

    return {
        "analytics": analytics
    }


# Get single purchase return
@router.get("/purchase-returns/{return_id}")
def get_one_purchase_return(
    return_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    purchase_return = get_single_purchase_return(
        db,
        return_id,
        current_user
    )

    return {
        "purchase_return": purchase_return
    }


# Get purchase return items
@router.get("/purchase-returns/{return_id}/items")
def get_return_items(
    return_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    items = get_purchase_return_items(
        db,
        return_id,
        current_user
    )

    return {
        "items": items
    }


# Get returnable purchase items
@router.get("/purchases/{purchase_id}/returnable-items")
def get_returnable_items(
    purchase_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    items = get_returnable_purchase_items(
        db,
        purchase_id,
        current_user
    )

    return {
        "items": items
    }