import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { wsService } from '../services/websocket';
import StatsCard from '../components/StatsCard';
import ProductCard from '../components/ProductCard';
import { Plus, AlertCircle, Wifi, WifiOff, RefreshCw, Package, Activity, DollarSign, TrendingDown, TrendingUp } from 'lucide-react';

function Dashboard() {
  const [stats, setStats] = useState({
    total_products: 0,
    active_products: 0,
    total_price_records: 0,
    average_price: null,
    min_price: null,
    max_price: null
  });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wsConnected, setWsConnected] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProductUrl, setNewProductUrl] = useState('');
  const [newProductTarget, setNewProductTarget] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Carregar dados iniciais
  useEffect(() => {
    loadDashboard();
    connectWebSocket();
  }, []);

  const connectWebSocket = () => {
    try {
      wsService.connect((message) => {
        console.log('Mensagem WebSocket recebida:', message);
        if (message.type === 'subscribed') {
          setWsConnected(true);
        } else if (message.type === 'price_update') {
          // Atualizar produto com novo preço
          setProducts(prev => prev.map(p =>
            p.id === message.product_id
              ? { ...p, current_price: message.price }
              : p
          ));
        } else if (message.type === 'alert') {
          // Mostrar alerta
          setSuccess(message.message);
          setTimeout(() => setSuccess(null), 5000);
        }
      });
      setWsConnected(true);
    } catch (error) {
      console.error('Erro ao conectar WebSocket:', error);
    }
  };

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [statsData, productsData] = await Promise.all([
        api.getStats(),
        api.getProducts()
      ]);
      setStats(statsData);
      setProducts(productsData);
      setError(null);
    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
      setError('Erro ao carregar dados do dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async () => {
    if (!newProductUrl.trim()) {
      setError('Por favor, insira uma URL');
      return;
    }

    try {
      setLoading(true);
      await api.createProduct(
        newProductUrl,
        newProductTarget ? parseFloat(newProductTarget) : null
      );
      setSuccess('Produto adicionado com sucesso!');
      setNewProductUrl('');
      setNewProductTarget('');
      setShowAddModal(false);
      await loadDashboard();
    } catch (error) {
      console.error('Erro ao adicionar produto:', error);
      setError('Erro ao adicionar produto. Verifique a URL.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Tem certeza que deseja deletar este produto?')) {
      try {
        await api.deleteProduct(productId);
        setSuccess('Produto deletado com sucesso!');
        await loadDashboard();
      } catch (error) {
        console.error('Erro ao deletar produto:', error);
        setError('Erro ao deletar produto');
      }
    }
  };

  const handleUpdateTarget = async (productId, targetPrice) => {
    try {
      await api.updateTargetPrice(productId, targetPrice);
      setSuccess('Preço alvo atualizado!');
      await loadDashboard();
    } catch (error) {
      console.error('Erro ao atualizar preço alvo:', error);
      setError('Erro ao atualizar preço alvo');
    }
  };

  if (loading && products.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Carregando dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Notificações */}
      {error && (
        <div className="fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-slideIn z-50">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}
      {success && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg animate-slideIn z-50">
          ✅ {success}
        </div>
      )}

      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">💰 Price Automation</h1>
              <p className="text-gray-500 text-sm mt-1">Sistema de monitoramento de preços em tempo real</p>
            </div>
            <div className="flex items-center gap-4">
              <div className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium ${
                wsConnected 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-red-100 text-red-700'
              }`}>
                {wsConnected ? (
                  <>
                    <Wifi className="w-4 h-4" />
                    Conectado
                  </>
                ) : (
                  <>
                    <WifiOff className="w-4 h-4" />
                    Desconectado
                  </>
                )}
              </div>
              <button
                onClick={loadDashboard}
                disabled={loading}
                className="p-2 hover:bg-gray-100 rounded-lg transition-smooth disabled:opacity-50"
              >
                <RefreshCw className={`w-5 h-5 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-smooth"
              >
                <Plus className="w-5 h-5" />
                Adicionar Produto
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        {/* Estatísticas */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Estatísticas Gerais</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatsCard
              icon={Package}
              title="Total de Produtos"
              value={stats.total_products}
              subtitle={`${stats.active_products} ativos`}
              color="blue"
            />
            <StatsCard
              icon={Activity}
              title="Registros de Preço"
              value={stats.total_price_records}
              color="purple"
            />
            <StatsCard
              icon={DollarSign}
              title="Preço Médio"
              value={`R$ ${stats.average_price?.toFixed(2) || '0.00'}`}
              color="green"
            />
            <StatsCard
              icon={TrendingDown}
              title="Preço Mínimo"
              value={`R$ ${stats.min_price?.toFixed(2) || '0.00'}`}
              color="orange"
            />
            <StatsCard
              icon={TrendingUp}
              title="Preço Máximo"
              value={`R$ ${stats.max_price?.toFixed(2) || '0.00'}`}
              color="red"
            />
          </div>
        </section>

        {/* Produtos */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Produtos Monitorados</h2>
            <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">
              {products.length} produtos
            </span>
          </div>

          {products.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-12 text-center">
              <div className="text-5xl mb-4">📦</div>
              <p className="text-gray-500 text-lg mb-4">Nenhum produto cadastrado ainda</p>
              <p className="text-gray-400 text-sm mb-6">Comece adicionando um produto para monitorar seus preços</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-smooth inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Adicionar Primeiro Produto
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onDelete={handleDeleteProduct}
                  onUpdateTarget={handleUpdateTarget}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Modal Adicionar Produto */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 animate-slideIn">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Adicionar Novo Produto</h3>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL do Produto *
                </label>
                <input
                  type="url"
                  placeholder="https://example.com/produto"
                  value={newProductUrl}
                  onChange={(e) => setNewProductUrl(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preço Alvo (opcional)
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={newProductTarget}
                  onChange={(e) => setNewProductTarget(e.target.value)}
                  step="0.01"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setNewProductUrl('');
                  setNewProductTarget('');
                  setError(null);
                }}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 rounded-lg transition-smooth"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddProduct}
                disabled={loading}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 rounded-lg transition-smooth disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Adicionando...' : 'Adicionar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
