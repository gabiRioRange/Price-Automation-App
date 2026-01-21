from .base_scraper import BaseScraper
from bs4 import BeautifulSoup


class AmazonScraper(BaseScraper):

    async def _parse_html(self, soup: BeautifulSoup, url: str) -> dict:
        try:
            title = soup.find('span', id='productTitle').get_text(strip=True)

            price_whole = soup.find('span', class_='a-price-whole')
            price_fraction = soup.find('span', class_='a-price-fraction')

            if price_whole:
                price = float(price_whole.get_text().replace('.', '').replace(',', '.'))
                if price_fraction:
                    price += float(f"0.{price_fraction.get_text()}")
            else:
                price = None

            availability = soup.find('div', id='availability')
            in_stock = 'estoque' in availability.get_text().lower() if availability else False

            return {
                'title': title,
                'price': price,
                'in_stock': in_stock,
                'url': url,
                'source': 'amazon'
            }
        except Exception as e:
            raise ValueError(f"Amazon parse error: {str(e)}")