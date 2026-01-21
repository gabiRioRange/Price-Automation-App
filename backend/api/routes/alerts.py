from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from pydantic import BaseModel
from datetime import datetime

from database import get_db
from models.alert import Alert, AlertType, AlertChannel

router = APIRouter()


class AlertResponse(BaseModel):
    id: int
    product_id: int
    alert_type: str
    channel: str
    message: str
    sent: bool
    created_at: datetime
    sent_at: datetime | None

    class Config:
        from_attributes = True


@router.get("/", response_model=List[AlertResponse])
async def list_alerts(
        product_id: int | None = None,
        sent: bool | None = None,
        limit: int = 50,
        db: AsyncSession = Depends(get_db)
):
    """Listar alertas"""
    query = select(Alert).limit(limit).order_by(Alert.created_at.desc())

    if product_id:
        query = query.where(Alert.product_id == product_id)
    if sent is not None:
        query = query.where(Alert.sent == sent)

    result = await db.execute(query)
    alerts = result.scalars().all()

    return alerts