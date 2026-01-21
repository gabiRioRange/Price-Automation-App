from sqlalchemy import String, Float, DateTime, ForeignKey, Boolean, Enum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime
import enum
from .product import Base


class AlertType(enum.Enum):
    PRICE_DROP = "price_drop"
    TARGET_REACHED = "target_reached"
    BACK_IN_STOCK = "back_in_stock"


class AlertChannel(enum.Enum):
    TELEGRAM = "telegram"
    EMAIL = "email"
    WEBSOCKET = "websocket"


class Alert(Base):
    __tablename__ = "alerts"

    id: Mapped[int] = mapped_column(primary_key=True)
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id", ondelete="CASCADE"), index=True)
    alert_type: Mapped[AlertType] = mapped_column()
    channel: Mapped[AlertChannel] = mapped_column()
    recipient: Mapped[str] = mapped_column(String(200))  # email, chat_id, etc
    message: Mapped[str] = mapped_column(String(500))
    sent: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    sent_at: Mapped[datetime] = mapped_column(DateTime, nullable=True)

    # Relationship
    product: Mapped["Product"] = relationship(back_populates="alerts")
