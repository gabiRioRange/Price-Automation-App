import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { api } from '../services/api';

export default function PriceChart({ productId, targetPrice }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    loadPriceHistory();
  }, [productId]);

  const loadPriceHistory = async () => {
    try {
      const [history, priceStats] = await Promise.all([
        api.getPriceHistory(productId, 30),
        api.getPriceStats(productId)
      ]);

      const chartData = history.map(item => ({
        date: new Date(item.scraped_at).toLocaleDateString('pt-BR', { month: 'short', day: 'numeric' }),
        price: item.price,
        target: targetPrice
      })).reverse();

      setData(chartData);
      setStats(priceStats);
    } catch (error) {
      console.error('Erro ao carregar histórico de preços:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 border border-gray-100 shimmer h-80" />
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 border border-gray-100 flex items-center justify-center h-80">
        <p className="text-gray-400 text-center">
          <span className="block text-2xl mb-2">📊</span>
          Sem dados de preço disponíveis ainda
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-semibold text-gray-900">Histórico de Preços (últimos 30 dias)</h3>
        {stats && (
          <div className="flex gap-4 text-xs">
            <div className="text-center">
              <p className="text-gray-500">Mínimo</p>
              <p className="font-semibold text-red-600">R$ {stats.min_price?.toFixed(2)}</p>
            </div>
            <div className="text-center">
              <p className="text-gray-500">Médio</p>
              <p className="font-semibold text-blue-600">R$ {stats.avg_price?.toFixed(2)}</p>
            </div>
            <div className="text-center">
              <p className="text-gray-500">Máximo</p>
              <p className="font-semibold text-green-600">R$ {stats.max_price?.toFixed(2)}</p>
            </div>
          </div>
        )}
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="date"
            stroke="#9ca3af"
            style={{ fontSize: '12px' }}
          />
          <YAxis
            stroke="#9ca3af"
            style={{ fontSize: '12px' }}
            label={{ value: 'Preço (R$)', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip
            formatter={(value) => `R$ ${value?.toFixed(2)}`}
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ fill: '#3b82f6', r: 4 }}
            activeDot={{ r: 6 }}
            name="Preço Atual"
          />
          {targetPrice && (
            <Line
              type="monotone"
              dataKey="target"
              stroke="#10b981"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              name="Preço Alvo"
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}