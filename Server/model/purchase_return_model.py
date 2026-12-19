from sqlalchemy import Column, Integer, String, Text, Numeric, DateTime, ForeignKey
from sqlalchemy.sql import func

from database import Base


class PurchaseReturn(Base):

    __tablename__ = "purchase_returns_table"

    id = Column(Integer, primary_key=True, index=True)

    return_number = Column(String(50), nullable=False, index=True)

    purchase_id = Column(
        Integer,
        ForeignKey("purchases_table.id"),
        nullable=False,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users_table.id"),
        nullable=False,
        index=True
    )

    total_amount = Column(
        Numeric(12, 2),
        nullable=False,
        default=0
    )

    reason = Column(Text, nullable=False)

    status = Column(
        String(30),
        nullable=False,
        default="completed"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )