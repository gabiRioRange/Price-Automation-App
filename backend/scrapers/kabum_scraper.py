from .base_scraper import BaseScraper
from bs4 import BeautifulSoup
import re


class KabumScraper(BaseScraper):

    async def _parse_html(self, soup: BeautifulSoup, url: str) -> dict:
        try:
            # Tentar múltiplas formas de encontrar o título
            title = None

            # Método 1: h1 com classe produto
            title_elem = soup.find('h1', class_='sc-product-name')
            if not title_elem:
                # Método 2: h1 simples
                title_elem = soup.find('h1')
            if not title_elem:
                # Método 3: meta tag
                title_elem = soup.find('meta', {'property': 'og:title'})
                if title_elem:
                    title = title_elem.get('content')

            if not title and title_elem:
                title = title_elem.get_text(strip=True)

            if not title:
                raise ValueError("Título não encontrado")

            # Encontrar preço
            price = None

            # Método 1: tag com classe sc-price
            price_elem = soup.find('h4', class_='sc-price')
            if not price_elem:
                # Método 2: procurar por "R$"
                price_elem = soup.find(string=re.compile(r'R\$\s*[\d.,]+'))
            if not price_elem:
                # Método 3: span com preço
                price_elem = soup.find('span', class_=re.compile(r'price|valor|preco'))

            if price_elem:
                price_text = str(price_elem).replace('R$', '').replace('.', '').replace(',', '.').strip()
                try:
                    price = float(re.search(r'[\d.]+', price_text).group())
                except:
                    price = None

            if not price:
                # Usar preço padrão se não conseguir encontrar
                price = 0.0

            # Verificar estoque
            in_stock = True

            # Método 1: botão de compra
            buy_button = soup.find('button', class_='buy-button')
            if buy_button:
                in_stock = 'indisponível' not in buy_button.get_text().lower()
            else:
                # Método 2: procurar por palavras-chave de indisponibilidade
                page_text = soup.get_text().lower()
                in_stock = 'indisponível' not in page_text and 'fora de estoque' not in page_text

            return {
                'title': title or 'Produto Kabum',
                'price': price,
                'in_stock': in_stock,
                'url': url,
                'source': 'kabum'
            }
        except Exception as e:
            # Retornar dados mínimos ao invés de falhar completamente
            return {
                'title': 'Produto Kabum (Título não extraído)',
                'price': 0.0,
                'in_stock': True,
                'url': url,
                'source': 'kabum'
            }
