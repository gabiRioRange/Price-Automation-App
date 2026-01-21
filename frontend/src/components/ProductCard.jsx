import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import {
  Trash2, Edit2, ExternalLink, TrendingDown, TrendingUp,
  Package, AlertCircle, Clock, Tag
} from 'lucide-react';

/**
 * Card de Produto Premium com Design Moderno
 * Exibe informações completas do produto monitorado
 */
export default function ProductCard({
  product,
  onDelete,
  onUpdateTarget,
  onViewDetails
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [targetPrice, setTargetPrice] = useState(product.target_price || '');
  const [isHovered, setIsHovered] = useState(false);

  const handleUpdate = () => {
    if (targetPrice && targetPrice !== product.target_price) {
      onUpdateTarget(product.id, parseFloat(targetPrice));
      setIsEditing(false);
    }
  };

  // Calcular diferença de preço
  const priceDiff = product.current_price != null && product.target_price != null
    ? product.current_price - product.target_price
    : null;

  const priceDiffPercent = priceDiff != null && product.target_price
    ? ((priceDiff / product.target_price) * 100).toFixed(1)
    : null;

  const isBelowTarget = priceDiff != null ? priceDiff < 0 : false;
  const isTargetReached = isBelowTarget || (product.target_price != null && product.current_price <= product.target_price);

  const statusColor = isTargetReached ? 'green' : (priceDiffPercent > 10 ? 'red' : 'blue');

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="h-full"
    >
      <div className={clsx(
        'card p-6 h-full flex flex-col transition-all duration-300 cursor-pointer relative overflow-hidden',
        isHovered && 'border-slate-600 shadow-2xl shadow-blue-900/20'
      )}>
        {/* Status Bar */}
        <div className={clsx(
          'absolute top-0 left-0 right-0 h-1 transition-all duration-300',
          statusColor === 'green' && 'bg-gradient-to-r from-green-600 to-green-400',
          statusColor === 'red' && 'bg-gradient-to-r from-red-600 to-red-400',
          statusColor === 'blue' && 'bg-gradient-to-r from-blue-600 to-blue-400'
        )} />

        {/* Header */}
        <div className="flex items-start justify-between mb-4 mt-2">
          <div className="flex-1">
            <h3 className="font-semibold text-slate-100 line-clamp-2 text-sm hover:text-blue-400 transition-colors">
              {product.name}
            </h3>
            <p className="text-xs text-slate-400 mt-1 capitalize">
              {product.source}
            </p>
          </div>
          <motion.a
            href={product.url}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.2, rotate: 45 }}
            className="text-slate-400 hover:text-blue-400 transition-colors flex-shrink-0"
          >
            <ExternalLink className="w-5 h-5" />
          </motion.a>
        </div>

        {/* Badges */}
        <div className="flex items-center flex-wrap gap-2 mb-4">
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className={clsx('badge text-xs', product.in_stock ? 'badge-success' : 'badge-danger')}
          >
            <Package className="w-3 h-3" />
            {product.in_stock ? 'Em estoque' : 'Fora de estoque'}
          </motion.span>

          {isTargetReached && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="badge badge-success"
            >
              <AlertCircle className="w-3 h-3" />
              Alvo atingido
            </motion.span>
          )}

          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="badge badge-info text-xs"
          >
            <span className={clsx(
              'status-indicator',
              product.status === 'active' && 'status-online',
              product.status === 'paused' && 'status-warning',
              product.status !== 'active' && product.status !== 'paused' && 'status-offline'
            )} />
            {product.status === 'active' ? 'Ativo' : product.status === 'paused' ? 'Pausado' : 'Inativo'}
          </motion.span>
        </div>

        {/* Prices */}
        <div className="space-y-3 mb-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Preço atual</span>
            <span className="text-lg font-bold text-slate-100">
              {product.current_price != null ? `R$ ${product.current_price.toFixed(2)}` : 'N/A'}
            </span>
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent" />

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Preço alvo</span>
            {isEditing ? (
              <input
                type="number"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                className="w-32 px-2 py-1 text-right text-sm font-bold bg-slate-700 border border-slate-600 rounded text-slate-100"
                step="0.01"
              />
            ) : (
              <span className="text-lg font-bold text-green-400">
                {product.target_price != null ? `R$ ${product.target_price.toFixed(2)}` : 'N/A'}
              </span>
            )}
          </div>

          {priceDiffPercent != null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={clsx(
                'flex items-center justify-between mt-2 p-2 rounded',
                isTargetReached ? 'bg-green-500/10' : (parseFloat(priceDiffPercent) > 10 ? 'bg-red-500/10' : 'bg-blue-500/10')
              )}
            >
              <span className="text-xs text-slate-400">Diferença</span>
              <div className="flex items-center gap-1">
                {isBelowTarget ? (
                  <TrendingDown className="w-4 h-4 text-green-400" />
                ) : (
                  <TrendingUp className="w-4 h-4 text-red-400" />
                )}
                <span className={clsx('font-semibold text-sm', isBelowTarget ? 'text-green-400' : 'text-red-400')}>
                  {isBelowTarget ? '-' : '+'} {Math.abs(parseFloat(priceDiffPercent)).toFixed(1)}%
                </span>
              </div>
            </motion.div>
          )}
        </div>

        {product.last_checked && (
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
            <Clock className="w-4 h-4" />
            <span>Atualizado: {new Date(product.last_checked).toLocaleString('pt-BR')}</span>
          </div>
        )}

        <div className="h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent mb-4 mt-auto" />

        {/* Actions */}
        <div className="flex gap-2">
          <AnimatePresence>
            {isEditing ? (
              <>
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={handleUpdate}
                  className="flex-1 btn btn-primary text-sm"
                >
                  Salvar
                </motion.button>
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => {
                    setIsEditing(false);
                    setTargetPrice(product.target_price || '');
                  }}
                  className="flex-1 btn btn-secondary text-sm"
                >
                  Cancelar
                </motion.button>
              </>
            ) : (
              <>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onViewDetails?.(product.id)}
                  className="flex-1 btn btn-secondary text-sm"
                >
                  <Tag className="w-4 h-4" />
                  Detalhes
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsEditing(true)}
                  className="btn btn-secondary px-3 text-sm"
                  title="Editar preço alvo"
                >
                  <Edit2 className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onDelete(product.id)}
                  className="btn btn-danger px-3 text-sm"
                  title="Deletar produto"
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
