import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime

from database import AsyncSessionLocal
from models.product import Product, ProductStatus
from models.price_history import PriceHistory
from services.scraper_service import ScraperService
from services.alert_service import AlertService


async def scheduled_scraping():
    """Job agendado para scraping de produtos"""
    async with AsyncSessionLocal() as db:
        # Buscar produtos ativos
        result = await db.execute(
            select(Product).where(Product.status == ProductStatus.ACTIVE)
        )
        products = result.scalars().all()

        scraper_service = ScraperService()
        alert_service = AlertService()

        for product in products:
            try:
                # Scrape
                scraped_data = await scraper_service.scrape_product(product.url)

                if not scraped_data:
                    continue

                old_price = product.current_price
                new_price = scraped_data['price']

                # Salvar histórico
                price_record = PriceHistory(
                    product_id=product.id,
                    price=new_price,
                    in_stock=scraped_data['in_stock']
                )
                db.add(price_record)

                # Atualizar produto
                product.current_price = new_price
                product.in_stock = scraped_data['in_stock']
                product.last_checked = datetime.utcnow()

                # Verificar alertas
                await alert_service.check_and_create_alerts(
                    product, new_price, old_price, db
                )

                await db.commit()

                # Delay entre produtos
                await asyncio.sleep(2)

            except Exception as e:
                print(f"Error scraping product {product.id}: {str(e)}")
                continue