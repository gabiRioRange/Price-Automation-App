import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
} from 'recharts';
import { Download, TrendingUp } from 'lucide-react';

/**
 * Gráfico de Preços Premium com Análise Visual
 * Mostra histórico com linha do preço real e alvo
 */
export default function PriceChart({
  data = [],
  productName = 'Produto',
  targetPrice = null,
  isLoading = false
}) {
  const [chartType, setChartType] = useState('line');

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="card p-6 h-96"
      >
        <div className="w-full h-full skeleton rounded-lg" />
      </motion.div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="card p-8 text-center"
      >
        <TrendingUp className="w-12 h-12 text-slate-500 mx-auto mb-4 opacity-50" />
        <p className="text-slate-400">Sem dados de histórico disponível</p>
        <p className="text-sm text-slate-500 mt-2">Aguarde a primeira coleta de preços</p>
      </motion.div>
    );
  }

  // Calcular estatísticas
  const prices = data.map(d => d.price).filter(p => p);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
  const lastPrice = prices[prices.length - 1];
  const firstPrice = prices[0];
  const priceChange = ((lastPrice - firstPrice) / firstPrice * 100).toFixed(1);

  // Tooltip customizado
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-700 rounded-lg p-3 shadow-lg">
          <p className="text-slate-100 font-medium">{payload[0].payload.date}</p>
          <p className="text-blue-400 text-sm">
            Preço: R$ {payload[0].value?.toFixed(2)}
          </p>
          {payload[1] && (
            <p className="text-green-400 text-sm">
              Alvo: R$ {payload[1].value?.toFixed(2)}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            Histórico de Preços
          </h3>
          <p className="text-sm text-slate-400 mt-1">{productName}</p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <div className="bg-slate-800 rounded-lg p-1 flex gap-1">
            <button
              onClick={() => setChartType('line')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                chartType === 'line'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Linha
            </button>
            <button
              onClick={() => setChartType('area')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                chartType === 'area'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Área
            </button>
          </div>
          <button className="p-2 hover:bg-slate-800 rounded-lg transition-colors">
            <Download className="w-5 h-5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 pb-6 border-b border-slate-800">
        <div>
          <p className="text-xs text-slate-400 mb-1">Mínimo</p>
          <p className="text-lg font-semibold text-red-400">R$ {minPrice.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-400 mb-1">Médio</p>
          <p className="text-lg font-semibold text-blue-400">R$ {avgPrice.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-400 mb-1">Máximo</p>
          <p className="text-lg font-semibold text-green-400">R$ {maxPrice.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs text-slate-400 mb-1">Variação</p>
          <p className={`text-lg font-semibold ${priceChange >= 0 ? 'text-red-400' : 'text-green-400'}`}>
            {priceChange >= 0 ? '+' : ''}{priceChange}%
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'line' ? (
            <ComposedChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="date"
                stroke="#64748b"
                style={{ fontSize: '12px' }}
              />
              <YAxis
                stroke="#64748b"
                style={{ fontSize: '12px' }}
                label={{ value: 'R$', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line
                type="monotone"
                dataKey="price"
                stroke="#3b82f6"
                strokeWidth={2.5}
                dot={{ fill: '#3b82f6', r: 4 }}
                activeDot={{ r: 6 }}
                name="Preço Atual"
              />
              {targetPrice && (
                <Line
                  type="monotone"
                  dataKey="target"
                  stroke="#22c55e"
                  strokeWidth={2}
                  strokeDasharray="8 4"
                  dot={false}
                  name="Preço Alvo"
                />
              )}
            </ComposedChart>
          ) : (
            <AreaChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="date"
                stroke="#64748b"
                style={{ fontSize: '12px' }}
              />
              <YAxis
                stroke="#64748b"
                style={{ fontSize: '12px' }}
                label={{ value: 'R$', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area
                type="monotone"
                dataKey="price"
                stroke="#3b82f6"
                fill="url(#colorPrice)"
                name="Preço Atual"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
