from .base_scraper import BaseScraper
from bs4 import BeautifulSoup
from typing import Dict


class MercadoLivreScraper(BaseScraper):

    async def _parse_html(self, soup: BeautifulSoup, url: str) -> Dict:
        """Parser específico do Mercado Livre"""
        try:
            title = soup.find('h1', class_='ui-pdp-title').get_text(strip=True)

            price_elem = soup.find('span', class_='andes-money-amount__fraction')
            price = float(price_elem.get_text().replace('.', '').replace(',', '.'))

            availability = soup.find('span', class_='ui-pdp-buybox__quantity__available')
            in_stock = availability is not None

            return {
                'title': title,
                'price': price,
                'in_stock': in_stock,
                'url': url,
                'source': 'mercadolivre'
            }
        except Exception as e:
            raise ValueError(f"Parse error: {str(e)}")