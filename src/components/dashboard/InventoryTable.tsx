import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { InventoryStats } from '../../lib/retail-engine';
import { AlertTriangle, CheckCircle2, Package } from 'lucide-react';

interface InventoryTableProps {
  data: { itemId: string; stats: InventoryStats; category: string }[];
}

export function InventoryTable({ data }: InventoryTableProps) {
  return (
    <div className="bg-white border border-slate-200 overflow-hidden">
      <div className="p-6 border-bottom border-slate-100 flex justify-between items-center">
        <h3 className="text-xs font-mono uppercase tracking-widest text-slate-500 italic font-serif">
          Optimization & Replenishment Queue
        </h3>
        <span className="text-[10px] font-mono text-slate-400 bg-slate-50 px-2 py-1">
          {data.length} ACTIVE SKUs
        </span>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-y border-slate-100 bg-slate-50/50">
              <th className="px-6 py-3 text-[10px] font-mono uppercase tracking-wider text-slate-500 font-medium">Product ID</th>
              <th className="px-6 py-3 text-[10px] font-mono uppercase tracking-wider text-slate-500 font-medium">Category</th>
              <th className="px-6 py-3 text-[10px] font-mono uppercase tracking-wider text-slate-500 font-medium text-right">On Hand</th>
              <th className="px-6 py-3 text-[10px] font-mono uppercase tracking-wider text-slate-500 font-medium text-right">SS / ROP</th>
              <th className="px-6 py-3 text-[10px] font-mono uppercase tracking-wider text-slate-500 font-medium text-right">EOQ</th>
              <th className="px-6 py-3 text-[10px] font-mono uppercase tracking-wider text-slate-500 font-medium text-center">Status</th>
              <th className="px-6 py-3 text-[10px] font-mono uppercase tracking-wider text-slate-500 font-medium text-right">Rec. Order</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((item, idx) => (
              <motion.tr 
                key={item.itemId}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="hover:bg-slate-50/80 transition-colors group cursor-default"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                        <Package className="w-4 h-4" />
                    </div>
                    <div>
                        <div className="text-sm font-mono font-medium text-slate-900">{item.itemId}</div>
                        <div className="text-[10px] font-mono text-slate-400 uppercase tracking-tighter">REF-{(idx + 1024).toString(16).toUpperCase()}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-[10px] font-mono uppercase text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    {item.category}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <span className="text-sm font-mono font-medium">{item.stats.currentOnHand}</span>
                </td>
                <td className="px-6 py-4 text-right text-[11px] font-mono text-slate-500">
                  {item.stats.safetyStock} <span className="text-slate-300 mx-1">/</span> {item.stats.reorderPoint}
                </td>
                <td className="px-6 py-4 text-right text-sm font-mono text-slate-600">
                  {item.stats.eoq}
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-center">
                    {item.stats.status === 'Healthy' ? (
                      <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-2 py-1 border border-emerald-100">
                        <CheckCircle2 className="w-3 h-3" />
                        <span className="text-[10px] font-mono uppercase">Healthy</span>
                      </div>
                    ) : item.stats.status === 'Reorder' ? (
                      <div className="flex items-center gap-1.5 text-amber-600 bg-amber-50 px-2 py-1 border border-amber-100">
                        <AlertTriangle className="w-3 h-3" />
                        <span className="text-[10px] font-mono uppercase">Reorder</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-rose-600 bg-rose-50 px-2 py-1 border border-rose-100">
                        <AlertTriangle className="w-3 h-3" />
                        <span className="text-[10px] font-mono uppercase">Critical</span>
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <span className={cn(
                    "text-sm font-mono font-bold",
                    item.stats.suggestedOrderQty > 0 ? "text-slate-900" : "text-slate-300"
                  )}>
                    {item.stats.suggestedOrderQty || '-'}
                  </span>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
