import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import PriceChart from '../components/PriceChart';
import { ArrowLeft, AlertCircle } from 'lucide-react';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const productData = await api.getProduct(id);
      setProduct(productData);
      setError(null);
    } catch (error) {
      console.error('Erro ao carregar produto:', error);
      setError('Erro ao carregar detalhes do produto');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Carregando detalhes...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4 font-medium"
          >
            <ArrowLeft className="w-5 h-5" />
            Voltar
          </button>
          <div className="bg-white rounded-lg shadow-sm p-8 border border-gray-100 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">{error || 'Produto não encontrado'}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium transition-smooth"
        >
          <ArrowLeft className="w-5 h-5" />
          Voltar ao Dashboard
        </button>

        {/* Produto Info */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
              <p className="text-gray-500">Fonte: {product.source.charAt(0).toUpperCase() + product.source.slice(1)}</p>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${
              product.status === 'active'
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-700'
            }`}>
              {product.status === 'active' ? '🟢 Ativo' : '⏸ Pausado'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-gray-500 text-sm mb-2">Preço Atual</p>
              <p className="text-3xl font-bold text-gray-900">
                R$ {product.current_price?.toFixed(2) || 'N/A'}
              </p>
              {product.in_stock ? (
                <p className="text-green-600 text-sm mt-2">✅ Em estoque</p>
              ) : (
                <p className="text-red-600 text-sm mt-2">❌ Fora de estoque</p>
              )}
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-gray-500 text-sm mb-2">Preço Alvo</p>
              <p className="text-3xl font-bold text-blue-600">
                {product.target_price ? `R$ ${product.target_price.toFixed(2)}` : 'Não definido'}
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-gray-500 text-sm mb-2">URL do Produto</p>
              <a
                href={product.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 truncate block text-sm font-medium"
              >
                Abrir no navegador →
              </a>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              📅 Criado em: {new Date(product.created_at).toLocaleString('pt-BR')}
            </p>
            {product.last_checked && (
              <p className="text-sm text-gray-500 mt-1">
                ⏱ Última atualização: {new Date(product.last_checked).toLocaleString('pt-BR')}
              </p>
            )}
          </div>
        </div>

        {/* Gráfico de Preços */}
        <PriceChart productId={product.id} targetPrice={product.target_price} />
      </div>
    </div>
  );
}

export default ProductDetail;
