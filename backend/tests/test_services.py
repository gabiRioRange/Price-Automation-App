import pytest
from backend.services.scraper_service import ScraperService


class TestScraperService:

    def test_detect_source_amazon(self):
        """Testar detecção de source Amazon"""
        service = ScraperService()
        url = "https://www.amazon.com.br/product/123"
        assert service._detect_source(url) == "amazon"

    def test_detect_source_mercadolivre(self):
        """Testar detecção de source Mercado Livre"""
        service = ScraperService()
        url = "https://www.mercadolivre.com.br/produto-teste"
        assert service._detect_source(url) == "mercadolivre"

    def test_detect_source_kabum(self):
        """Testar detecção de source Kabum"""
        service = ScraperService()
        url = "https://www.kabum.com.br/produto/123"
        assert service._detect_source(url) == "kabum"

    def test_detect_source_unsupported(self):
        """Testar URL não suportada"""
        service = ScraperService()
        with pytest.raises(ValueError):
            service._detect_source("https://unsupported-site.com")