from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List
from pydantic import BaseModel, HttpUrl
from datetime import datetime

from database import get_db
from models.product import Product, ProductStatus
from models.price_history import PriceHistory
from services.scraper_service import ScraperService

router = APIRouter()


# Factory function para ScraperService
def get_scraper_service() -> ScraperService:
    return ScraperService()


class ProductCreate(BaseModel):
    url: str  # aceitar string; validar manualmente
    target_price: float | None = None


class ProductResponse(BaseModel):
    id: int
    url: str
    name: str
    source: str
    current_price: float | None
    target_price: float | None
    status: str
    in_stock: bool
    last_checked: datetime | None
    created_at: datetime

    class Config:
        from_attributes = True


class StatsResponse(BaseModel):
    total_products: int
    active_products: int
    total_price_records: int
    average_price: float | None
    min_price: float | None
    max_price: float | None


@router.post("/", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
async def create_product(
        product: ProductCreate,
        db: AsyncSession = Depends(get_db),
        scraper_service: ScraperService = Depends(get_scraper_service)
):
    """Cadastrar novo produto para monitoramento"""
    # Normalizar URL: aceitar ID/slug do Kabum
    raw = product.url.strip()
    normalized_url = raw
    if not raw.lower().startswith("http://") and not raw.lower().startswith("https://"):
        # Kabum ID (somente números)
        if raw.isdigit():
            normalized_url = f"https://www.kabum.com.br/produto/{raw}"
        else:
            # slug com hifens
            normalized_url = f"https://www.kabum.com.br/produto/{raw}"

    # validação simples
    if not normalized_url.lower().startswith("http://") and not normalized_url.lower().startswith("https://"):
        raise HTTPException(status_code=400, detail="URL inválida")

    # Verificar se já existe
    result = await db.execute(select(Product).where(Product.url == normalized_url))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Produto já cadastrado")

    # Fazer primeiro scraping
    scraped_data = await scraper_service.scrape_product(normalized_url)
    if not scraped_data:
        raise HTTPException(status_code=400, detail="Não foi possível extrair dados do produto")

    # Criar produto
    new_product = Product(
        url=normalized_url,
        name=scraped_data['title'],
        source=scraped_data['source'],
        current_price=scraped_data['price'],
        target_price=product.target_price,
        in_stock=scraped_data['in_stock'],
        last_checked=datetime.utcnow()
    )

    db.add(new_product)
    await db.commit()
    await db.refresh(new_product)

    return new_product


@router.get("/", response_model=List[ProductResponse])
async def list_products(
        skip: int = 0,
        limit: int = 100,
        status_filter: ProductStatus | None = None,
        db: AsyncSession = Depends(get_db)
):
    """Listar produtos cadastrados"""
    query = select(Product).offset(skip).limit(limit)
    if status_filter:
        query = query.where(Product.status == status_filter)

    result = await db.execute(query.order_by(Product.created_at.desc()))
    products = result.scalars().all()
    return products


@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(product_id: int, db: AsyncSession = Depends(get_db)):
    """Obter detalhes de um produto"""
    result = await db.execute(select(Product).where(Product.id == product_id))
    product = result.scalar_one_or_none()

    if not product:
        raise HTTPException(status_code=404, detail="Produto não encontrado")

    return product


@router.patch("/{product_id}/target-price")
async def update_target_price(
        product_id: int,
        target_price: float,
        db: AsyncSession = Depends(get_db)
):
    """Atualizar preço alvo"""
    result = await db.execute(select(Product).where(Product.id == product_id))
    product = result.scalar_one_or_none()

    if not product:
        raise HTTPException(status_code=404, detail="Produto não encontrado")

    product.target_price = target_price
    await db.commit()

    return {"message": "Preço alvo atualizado", "target_price": target_price}


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(product_id: int, db: AsyncSession = Depends(get_db)):
    """Deletar produto"""
    result = await db.execute(select(Product).where(Product.id == product_id))
    product = result.scalar_one_or_none()

    if not product:
        raise HTTPException(status_code=404, detail="Produto não encontrado")

    product.status = ProductStatus.DELETED
    await db.commit()


@router.get("/stats/all", response_model=StatsResponse)
async def get_stats(db: AsyncSession = Depends(get_db)):
    """Obter estatísticas gerais do sistema"""
    # Total de produtos
    total_result = await db.execute(select(func.count(Product.id)))
    total_products = total_result.scalar() or 0

    # Produtos ativos
    active_result = await db.execute(
        select(func.count(Product.id)).where(Product.status == ProductStatus.ACTIVE)
    )
    active_products = active_result.scalar() or 0

    # Total de registros de preço
    price_result = await db.execute(select(func.count(PriceHistory.id)))
    total_price_records = price_result.scalar() or 0

    # Estatísticas de preço
    stats_result = await db.execute(
        select(
            func.avg(PriceHistory.price).label('avg'),
            func.min(PriceHistory.price).label('min'),
            func.max(PriceHistory.price).label('max')
        )
    )
    stats = stats_result.one()

    return StatsResponse(
        total_products=total_products,
        active_products=active_products,
        total_price_records=total_price_records,
        average_price=float(stats.avg) if stats.avg else None,
        min_price=float(stats.min) if stats.min else None,
        max_price=float(stats.max) if stats.max else None
    )
