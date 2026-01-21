import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Plus, LogOut, Menu, X } from 'lucide-react';
import StatCard from '../components/StatCard';
import ProductCard from '../components/ProductCard';
import AdvancedPriceChart from '../components/AdvancedPriceChart';
import { api } from '../services/api';
import { useWebSocket } from '../services/websocket';

/**
 * Dashboard Premium SaaS
 * Layout moderno com dark mode, gráficos e animações
 */
export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [targetPrice, setTargetPrice] = useState('');

  // WebSocket para atualizações em tempo real
  const { isConnected } = useWebSocket();

  // Fetch initial data
  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 60000); // 1 minuto
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [productsRes, statsRes] = await Promise.all([
        api.getProducts(),
        api.getStats?.(),
      ]);

      setProducts(productsRes);
      if (statsRes) setStats(statsRes);

      // Gerar dados para gráfico
      generateChartData(productsRes);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateChartData = (prods) => {
    if (prods.length === 0) return;

    // Simulação de dados de histórico
    const dates = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toLocaleDateString('pt-BR', { month: 'short', day: 'numeric' });
    });

    const data = dates.map((date, i) => ({
      date,
      price: prods[0]?.current_price * (0.95 + Math.random() * 0.1) || 0,
      target: prods[0]?.target_price || 0,
    }));

    setChartData(data);
  };

  // Add helper to normalize URL input
  function normalizeProductUrl(raw) {
    if (!raw) return '';
    const val = raw.trim();
    // Accept full URLs
    if (/^https?:\/\//i.test(val)) return val;
    // Try to detect Kabum ID/slug
    // Numeric ID only → https://www.kabum.com.br/produto/{id}
    if (/^\d{4,}$/.test(val)) {
      return `https://www.kabum.com.br/produto/${val}`;
    }
    // Slug (contains letters and dashes) → assume kabum slug form
    if (/^[a-z0-9-]+$/i.test(val)) {
      return `https://www.kabum.com.br/produto/${val}`;
    }
    return val;
  }

  const handleAddProduct = async () => {
    const normalizedUrl = normalizeProductUrl(url);
    if (!normalizedUrl || !/^https?:\/\//i.test(normalizedUrl)) {
      alert('Por favor, informe uma URL válida do produto (ex: https://... ou ID/slug do Kabum).');
      return;
    }
    if (!targetPrice) {
      alert('Informe o preço alvo (R$).');
      return;
    }

    try {
      const response = await api.createProduct({
        url: normalizedUrl,
        target_price: parseFloat(targetPrice),
      });

      setProducts([response, ...products]);
      setShowAddModal(false);
      setUrl('');
      setTargetPrice('');
    } catch (error) {
      console.error('Erro ao criar produto:', error);
      const msg = error?.response?.data?.detail || error?.message || 'Falha ao cadastrar o produto.';
      alert(msg);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('Tem certeza que deseja deletar?')) return;

    try {
      await api.deleteProduct(id);
      setProducts(products.filter(p => p.id !== id));
    } catch (error) {
      alert('Erro ao deletar produto');
    }
  };

  const handleUpdateTarget = async (id, newTarget) => {
    try {
      await api.updateProduct(id, { target_price: newTarget });
      setProducts(
        products.map(p =>
          p.id === id ? { ...p, target_price: newTarget } : p
        )
      );
    } catch (error) {
      alert('Erro ao atualizar preço alvo');
    }
  };

  // Calcular estatísticas
  const totalProducts = products.length;
  const avgPrice = products.length > 0
    ? products.reduce((sum, p) => sum + (p.current_price || 0), 0) / products.length
    : 0;
  const totalSavings = products.reduce((sum, p) => {
    const diff = (p.target_price || 0) - (p.current_price || 0);
    return sum + (diff > 0 ? diff : 0);
  }, 0);

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Navigation */}
      <nav className="glass-sm sticky top-0 z-50 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600" />
            <h1 className="text-xl font-bold text-slate-100 hidden sm:block">
              Price Automation
            </h1>
          </div>

          {/* Center - Status */}
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'status-online' : 'status-offline'}`} />
            <span className="text-xs text-slate-400">
              {isConnected ? 'Conectado' : 'Desconectado'}
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 md:gap-4">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <Bell className="w-5 h-5 text-slate-400" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAddModal(true)}
              className="btn btn-primary hidden sm:flex"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar</span>
            </motion.button>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-2 hover:bg-slate-800 rounded-lg"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-slate-100 mb-2">
            Dashboard de Preços
          </h2>
          <p className="text-slate-400">
            Monitore e otimize preços de produtos em tempo real
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0 }}
          >
            <StatCard
              icon={({ className }) => (
                <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              )}
              title="Total de Produtos"
              value={totalProducts}
              color="blue"
              isLoading={loading}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <StatCard
              icon={({ className }) => (
                <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              title="Preço Médio"
              value={avgPrice}
              subtitle="R$ em média"
              color="green"
              isLoading={loading}
              decimals={2}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <StatCard
              icon={({ className }) => (
                <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              )}
              title="Economia Potencial"
              value={totalSavings}
              subtitle="Em economias"
              color="green"
              isLoading={loading}
              decimals={2}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <StatCard
              icon={({ className }) => (
                <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              )}
              title="Ativos"
              value={products.filter(p => p.status === 'active').length}
              subtitle="Sendo monitorados"
              color="purple"
              isLoading={loading}
            />
          </motion.div>
        </div>

        {/* Chart */}
        {chartData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-8"
          >
            <AdvancedPriceChart
              data={chartData}
              productName={products[0]?.name || 'Produto'}
              targetPrice={products[0]?.target_price}
              isLoading={loading}
            />
          </motion.div>
        )}

        {/* Products Section */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-slate-100">Produtos Monitorados</h3>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn btn-primary sm:hidden"
            >
              <Plus className="w-4 h-4" />
              Adicionar
            </button>
          </div>

          {products.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <div className="text-6xl mb-4">📦</div>
              <h4 className="text-xl font-semibold text-slate-300 mb-2">
                Nenhum produto ainda
              </h4>
              <p className="text-slate-400 mb-4">
                Comece a monitorar preços agora mesmo!
              </p>
              <button
                onClick={() => setShowAddModal(true)}
                className="btn btn-primary"
              >
                Adicionar Primeiro Produto
              </button>
            </motion.div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {products.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onDelete={handleDeleteProduct}
                  onUpdateTarget={handleUpdateTarget}
                />
              ))}
            </motion.div>
          )}
        </div>
      </main>

      {/* Add Product Modal */}
      {showAddModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setShowAddModal(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={e => e.stopPropagation()}
            className="card w-full max-w-md p-6"
          >
            <h3 className="text-xl font-bold text-slate-100 mb-4">
              Adicionar Novo Produto
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  URL do Produto
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Preço Alvo (R$)
                </label>
                <input
                  type="number"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(e.target.value)}
                  placeholder="0.00"
                  step="0.01"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 btn btn-secondary"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddProduct}
                className="flex-1 btn btn-primary"
              >
                Adicionar
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
