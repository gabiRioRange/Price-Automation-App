import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import { TrendingUp, TrendingDown } from 'lucide-react';

/**
 * Componente de Card de Estatística Premium
 * Exibe métricas com visualização moderna e animações
 */
export default function StatCard({
  icon: Icon,
  title,
  value,
  subtitle,
  trend,
  color = 'blue',
  isLoading = false,
  decimals = 2,
}) {
  const colorClasses = {
    blue: 'from-blue-600/20 to-blue-400/10 border-blue-500/30 text-blue-400',
    green: 'from-green-600/20 to-green-400/10 border-green-500/30 text-green-400',
    red: 'from-red-600/20 to-red-400/10 border-red-500/30 text-red-400',
    purple: 'from-purple-600/20 to-purple-400/10 border-purple-500/30 text-purple-400',
    yellow: 'from-yellow-600/20 to-yellow-400/10 border-yellow-500/30 text-yellow-400',
  };

  const iconBg = {
    blue: 'bg-blue-600/20',
    green: 'bg-green-600/20',
    red: 'bg-red-600/20',
    purple: 'bg-purple-600/20',
    yellow: 'bg-yellow-600/20',
  };

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={clsx(
          'card p-6 border',
          `bg-gradient-to-br ${colorClasses[color]}`
        )}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 skeleton rounded-lg" />
            <div className="w-8 h-8 skeleton rounded-lg" />
          </div>
          <div className="w-20 h-4 skeleton rounded" />
          <div className="w-32 h-8 skeleton rounded" />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, translateY: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={clsx(
        'card p-6 border card-hover group',
        `bg-gradient-to-br ${colorClasses[color]}`
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className={clsx('p-3 rounded-lg', iconBg[color])}>
          {Icon && <Icon className="w-6 h-6" />}
        </div>
        {trend && (
          <div className={clsx(
            'flex items-center gap-1 text-sm font-semibold',
            trend > 0 ? 'text-red-400' : 'text-green-400'
          )}>
            {trend > 0 ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )}
            {Math.abs(trend)}%
          </div>
        )}
      </div>

      {/* Title */}
      <p className="text-sm font-medium text-slate-400 mb-2">{title}</p>

      {/* Value */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="text-3xl font-bold text-slate-100 mb-1">
          {typeof value === 'number' ? value.toFixed(decimals) : value}
        </h3>
      </motion.div>

      {/* Subtitle */}
      {subtitle && (
        <p className="text-xs text-slate-500">{subtitle}</p>
      )}

      {/* Bottom accent line */}
      <div className="mt-4 h-1 w-full bg-gradient-to-r from-transparent via-slate-700/50 to-transparent" />
    </motion.div>
  );
}
