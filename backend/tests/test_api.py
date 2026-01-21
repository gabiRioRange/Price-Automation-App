import pytest
from httpx import AsyncClient


class TestProductAPI:

    @pytest.mark.asyncio
    async def test_create_product(self, client: AsyncClient):
        """Testar criação de produto"""
        response = await client.post(
            "/api/products/",
            json={
                "url": "https://www.mercadolivre.com.br/test",
                "target_price": 100.0
            }
        )
        assert response.status_code == 201
        data = response.json()
        assert "id" in data
        assert data["url"] == "https://www.mercadolivre.com.br/test"

    @pytest.mark.asyncio
    async def test_list_products(self, client: AsyncClient):
        """Testar listagem de produtos"""
        response = await client.get("/api/products/")
        assert response.status_code == 200
        assert isinstance(response.json(), list)

    @pytest.mark.asyncio
    async def test_get_product_not_found(self, client: AsyncClient):
        """Testar produto não encontrado"""
        response = await client.get("/api/products/99999")
        assert response.status_code == 404

    @pytest.mark.asyncio
    async def test_update_target_price(self, client: AsyncClient):
        """Testar atualização de preço alvo"""
        # Criar produto primeiro
        create_response = await client.post(
            "/api/products/",
            json={"url": "https://test.com/product", "target_price": 100.0}
        )
        product_id = create_response.json()["id"]

        # Atualizar preço alvo
        response = await client.patch(
            f"/api/products/{product_id}/target-price",
            params={"target_price": 80.0}
        )
        assert response.status_code == 200
        assert response.json()["target_price"] == 80.0