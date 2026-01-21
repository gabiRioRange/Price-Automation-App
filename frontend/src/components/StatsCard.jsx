import React from 'react';
import { TrendingDown, Package, DollarSign, Activity } from 'lucide-react';

function StatsCard({ icon: Icon, title, value, subtitle, trend = null, color = 'blue' }) {
  const colorClasses = {
    blue: 'from-blue-50 to-blue-100 text-blue-600',
    green: 'from-green-50 to-green-100 text-green-600',
    orange: 'from-orange-50 to-orange-100 text-orange-600',
    purple: 'from-purple-50 to-purple-100 text-purple-600',
    red: 'from-red-50 to-red-100 text-red-600',
  };

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-smooth p-6 border border-gray-100">
      <div className={`bg-gradient-to-br ${colorClasses[color]} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
        <Icon className="w-6 h-6" />
      </div>
      <p className="text-gray-500 text-sm font-medium">{title}</p>
      <div className="flex items-end justify-between mt-2">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-sm font-semibold ${trend > 0 ? 'text-red-500' : 'text-green-500'}`}>
            <TrendingDown className={`w-4 h-4 ${trend > 0 ? '' : 'rotate-180'}`} />
            {Math.abs(trend)}%
          </div>
        )}
      </div>
    </div>
  );
}

export default StatsCard;
