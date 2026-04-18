import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isUp: boolean;
  };
  className?: string;
}

export function MetricCard({ title, value, subtitle, icon: Icon, trend, className }: MetricCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "bg-white border border-slate-200 p-6 rounded-none", // Technical Dashboard style: no rounded corners or small ones
        "hover:border-slate-400 transition-colors",
        className
      )}
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-slate-500 mb-1 italic font-serif">
            {title}
          </p>
          <h3 className="text-3xl font-mono font-medium tracking-tight text-slate-900">
            {value}
          </h3>
          {subtitle && (
            <p className="text-xs text-slate-400 mt-1 font-mono">{subtitle}</p>
          )}
        </div>
        <div className="p-2 bg-slate-50 border border-slate-100">
          <Icon className="w-5 h-5 text-slate-600" />
        </div>
      </div>
      
      {trend && (
        <div className="mt-4 flex items-center gap-2">
          <span className={cn(
            "text-xs font-mono px-1.5 py-0.5",
            trend.isUp ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-rose-50 text-rose-700 border border-rose-100"
          )}>
            {trend.isUp ? "+" : "-"}{Math.abs(trend.value)}%
          </span>
          <span className="text-[10px] uppercase tracking-tighter text-slate-400 font-mono">Vs Last Month</span>
        </div>
      )}
    </motion.div>
  );
}
