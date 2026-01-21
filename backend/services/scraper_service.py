from typing import Dict, Optional
import redis.asyncio as redis
from scrapers.amazon_scraper import AmazonScraper
from scrapers.mercadolivre_scraper import MercadoLivreScraper
from scrapers.kabum_scraper import KabumScraper
from config import settings


class ScraperService:
    """Serviço central de scraping"""

    def __init__(self):
        self.redis_client = None
        self.scrapers = {
            'amazon': AmazonScraper,
            'mercadolivre': MercadoLivreScraper,
            'kabum': KabumScraper
        }

    async def init_redis(self):
        if not self.redis_client:
            self.redis_client = await redis.from_url(settings.REDIS_URL)

    def _detect_source(self, url: str) -> str:
        """Detectar source pela URL"""
        url_lower = url.lower()
        if 'amazon.com' in url_lower:
            return 'amazon'
        elif 'mercadolivre.com' in url_lower or 'mercadolibre.com' in url_lower:
            return 'mercadolivre'
        elif 'kabum.com' in url_lower:
            return 'kabum'
        raise ValueError("Source não suportado")

    async def scrape_product(self, url: str) -> Optional[Dict]:
        """Scrape produto detectando automaticamente o source"""
        await self.init_redis()

        source = self._detect_source(url)
        scraper_class = self.scrapers[source]
        scraper = scraper_class(cache_client=self.redis_client)

        return await scraper.scrape(url)