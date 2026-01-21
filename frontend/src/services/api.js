import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 90000, // 90 segundos para acomodar scrapers lentos
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  // Health check
  async getHealth() {
    try {
      const response = await apiClient.get('/');
      return response.data;
    } catch (error) {
      return { status: 'error', message: error.message };
    }
  },

  // Products
  async getProducts(skip = 0, limit = 100) {
    try {
      const response = await apiClient.get('/api/products/', {
        params: { skip, limit }
      });
      return response.data || [];
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
      return [];
    }
  },

  async getProduct(productId) {
    try {
      const response = await apiClient.get(`/api/products/${productId}`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao buscar produto ${productId}:`, error);
      return null;
    }
  },

  async createProduct(payloadOrUrl, maybeTarget = null) {
    try {
      let payload;
      if (typeof payloadOrUrl === 'object' && payloadOrUrl !== null) {
        // Already in correct shape
        payload = {
          url: payloadOrUrl.url,
          target_price: payloadOrUrl.target_price ?? null,
        };
      } else {
        // Backward compatibility: (url, targetPrice)
        payload = {
          url: payloadOrUrl,
          target_price: maybeTarget,
        };
      }
      const response = await apiClient.post('/api/products/', payload);
      return response.data;
    } catch (error) {
      console.error('Erro ao criar produto:', error);
      throw error;
    }
  },

  async updateTargetPrice(productId, targetPrice) {
    try {
      const response = await apiClient.patch(
        `/api/products/${productId}/target-price`,
        null,
        { params: { target_price: targetPrice } }
      );
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar preço alvo:', error);
      throw error;
    }
  },

  async deleteProduct(productId) {
    try {
      await apiClient.delete(`/api/products/${productId}`);
      return true;
    } catch (error) {
      console.error('Erro ao deletar produto:', error);
      return false;
    }
  },

  // Stats
  async getStats() {
    try {
      const response = await apiClient.get('/api/stats');
      return response.data || {
        total_products: 0,
        active_products: 0,
        total_price_records: 0,
        average_price: null,
        min_price: null,
        max_price: null
      };
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      return {
        total_products: 0,
        active_products: 0,
        total_price_records: 0,
        average_price: null,
        min_price: null,
        max_price: null
      };
    }
  },

  // Prices
  async getPriceHistory(productId, limit = 100) {
    try {
      const response = await apiClient.get(`/api/prices/${productId}/history`, {
        params: { limit }
      });
      return response.data || [];
    } catch (error) {
      console.error(`Erro ao buscar histórico de preços:`, error);
      return [];
    }
  },

  async getPriceStats(productId) {
    try {
      const response = await apiClient.get(`/api/prices/${productId}/stats`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao buscar estatísticas de preço:`, error);
      return null;
    }
  },

  // Alerts
  async getAlerts(productId = null, sent = null, limit = 50) {
    try {
      const params = { limit };
      if (productId !== null) params.product_id = productId;
      if (sent !== null) params.sent = sent;

      const response = await apiClient.get('/api/alerts/', { params });
      return response.data || [];
    } catch (error) {
      console.error('Erro ao buscar alertas:', error);
      return [];
    }
  }
};

export default apiClient;
