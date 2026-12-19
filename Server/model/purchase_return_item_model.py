from sqlalchemy import Column, Integer, Numeric, ForeignKey

from database import Base


class PurchaseReturnItem(Base):

    __tablename__ = "purchase_return_items_table"

    id = Column(Integer, primary_key=True, index=True)

    return_id = Column(
        Integer,
        ForeignKey("purchase_returns_table.id"),
        nullable=False,
        index=True
    )

    purchase_item_id = Column(
        Integer,
        ForeignKey("purchase_items_table.id"),
        nullable=False
    )

    inventory_id = Column(
        Integer,
        ForeignKey("inventory_table.id"),
        nullable=False
    )

    quantity = Column(Integer, nullable=False)

    unit_cost = Column(Numeric(12, 2), nullable=False)

    subtotal = Column(Numeric(12, 2), nullable=False)