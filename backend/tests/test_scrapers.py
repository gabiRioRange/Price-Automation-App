import pytest
from backend.scrapers.base_scraper import BaseScraper
from backend.scrapers.mercadolivre_scraper import MercadoLivreScraper


class TestBaseScraper:

    @pytest.mark.asyncio
    async def test_user_agent_rotation(self):
        """Testar rotação de user agents"""
        scraper = MercadoLivreScraper()
        assert len(scraper.USER_AGENTS) > 0

    @pytest.mark.asyncio
    async def test_retry_logic(self):
        """Testar lógica de retry"""
        scraper = MercadoLivreScraper()
        # Mock de URL inválida
        result = await scraper.scrape("https://invalid-url-test.com")
        assert result is None


class TestMercadoLivreScraper:

    @pytest.mark.asyncio
    async def test_parse_html_success(self):
        """Testar parse de HTML válido"""
        from bs4 import BeautifulSoup

        html = """
        <html>
            <h1 class="ui-pdp-title">Produto Teste</h1>
            <span class="andes-money-amount__fraction">199</span>
            <span class="ui-pdp-buybox__quantity__available">Disponível</span>
        </html>
        """

        scraper = MercadoLivreScraper()
        soup = BeautifulSoup(html, 'html.parser')

        result = await scraper._parse_html(soup, "https://test.com")

        assert result['title'] == "Produto Teste"
        assert result['price'] == 199.0
        assert result['in_stock'] == True
        assert result['source'] == 'mercadolivre'

    @pytest.mark.asyncio
    async def test_parse_html_failure(self):
        """Testar parse de HTML inválido"""
        from bs4 import BeautifulSoup

        html = "<html><body>Invalid</body></html>"
        scraper = MercadoLivreScraper()
        soup = BeautifulSoup(html, 'html.parser')

        with pytest.raises(ValueError):
            await scraper._parse_html(soup, "https://test.com")