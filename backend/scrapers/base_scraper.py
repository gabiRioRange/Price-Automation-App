from abc import ABC, abstractmethod
from typing import Optional, Dict
import httpx
from playwright.async_api import async_playwright
from bs4 import BeautifulSoup
import random
import asyncio


class BaseScraper(ABC):
    """Base abstrata para todos os scrapers"""

    USER_AGENTS = [
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'
    ]

    def __init__(self, cache_client=None):
        self.cache = cache_client
        self.max_retries = 3

    async def scrape(self, url: str) -> Optional[Dict]:
        """Método principal com fallback automático"""
        cached = await self._get_from_cache(url)
        if cached:
            return cached

        # Tenta httpx primeiro
        data = await self._scrape_with_httpx(url)
        if not data:
            # Fallback para Playwright
            data = await self._scrape_with_playwright(url)

        if data:
            await self._save_to_cache(url, data)
        return data

    async def _scrape_with_httpx(self, url: str) -> Optional[Dict]:
        """Scraping leve com httpx + BeautifulSoup"""
        for attempt in range(self.max_retries):
            try:
                await asyncio.sleep(random.uniform(1, 3))

                async with httpx.AsyncClient() as client:
                    headers = {'User-Agent': random.choice(self.USER_AGENTS)}
                    response = await client.get(url, headers=headers, timeout=30)
                    response.raise_for_status()

                    soup = BeautifulSoup(response.text, 'html.parser')
                    return await self._parse_html(soup, url)

            except Exception as e:
                if attempt == self.max_retries - 1:
                    return None
                await asyncio.sleep(2 ** attempt)
        return None

    async def _scrape_with_playwright(self, url: str) -> Optional[Dict]:
        """Fallback para sites JavaScript pesados"""
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            context = await browser.new_context(
                user_agent=random.choice(self.USER_AGENTS)
            )
            page = await context.new_page()

            try:
                # Aumentar timeout para 60 segundos
                await page.goto(url, wait_until='networkidle', timeout=60000)
                content = await page.content()
                soup = BeautifulSoup(content, 'html.parser')
                data = await self._parse_html(soup, url)
                return data
            except Exception as e:
                print(f"Playwright error: {str(e)}")
                return None
            finally:
                await browser.close()

    @abstractmethod
    async def _parse_html(self, soup: BeautifulSoup, url: str) -> Dict:
        """Implementado por cada scraper específico"""
        pass

    async def _get_from_cache(self, url: str) -> Optional[Dict]:
        if not self.cache:
            return None
        try:
            import json
            cache_key = f"scraper:{url}"
            cached_data = await self.cache.get(cache_key)
            if cached_data:
                return json.loads(cached_data)
        except Exception as e:
            print(f"Cache get error: {str(e)}")
        return None

    async def _save_to_cache(self, url: str, data: Dict) -> bool:
        if not self.cache:
            return False
        try:
            import json
            from config import settings
            cache_key = f"scraper:{url}"
            await self.cache.setex(
                cache_key,
                settings.CACHE_TTL,
                json.dumps(data)
            )
            return True
        except Exception as e:
            print(f"Cache set error: {str(e)}")
            return False
