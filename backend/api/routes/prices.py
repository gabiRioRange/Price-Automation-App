from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from pydantic import BaseModel
from datetime import datetime

from database import get_db
from models.price_history import PriceHistory

router = APIRouter()


class PriceHistoryResponse(BaseModel):
    id: int
    price: float
    in_stock: bool
    scraped_at: datetime

    class Config:
        from_attributes = True


@router.get("/{product_id}/history", response_model=List[PriceHistoryResponse])
async def get_price_history(
        product_id: int,
        limit: int = 100,
        db: AsyncSession = Depends(get_db)
):
    """Obter histórico de preços de um produto"""
    query = select(PriceHistory).where(
        PriceHistory.product_id == product_id
    ).order_by(PriceHistory.scraped_at.desc()).limit(limit)

    result = await db.execute(query)
    history = result.scalars().all()

    return history


@router.get("/{product_id}/stats")
async def get_price_stats(product_id: int, db: AsyncSession = Depends(get_db)):
    """Estatísticas de preço"""
    from sqlalchemy import func

    query = select(
        func.min(PriceHistory.price).label('min_price'),
        func.max(PriceHistory.price).label('max_price'),
        func.avg(PriceHistory.price).label('avg_price'),
        func.count(PriceHistory.id).label('total_records')
    ).where(PriceHistory.product_id == product_id)

    result = await db.execute(query)
    stats = result.one()

    return {
        "min_price": float(stats.min_price) if stats.min_price else None,
        "max_price": float(stats.max_price) if stats.max_price else None,
        "avg_price": float(stats.avg_price) if stats.avg_price else None,
        "total_records": stats.total_records
    }