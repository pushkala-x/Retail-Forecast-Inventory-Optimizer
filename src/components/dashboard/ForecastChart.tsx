import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Legend 
} from 'recharts';
import { motion } from 'motion/react';

interface ForecastChartProps {
  data: any[];
  title: string;
}

export function ForecastChart({ data, title }: ForecastChartProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white border border-slate-200 p-6 h-[400px] flex flex-col"
    >
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xs font-mono uppercase tracking-widest text-slate-500 italic font-serif">
          {title}
        </h3>
        <div className="flex gap-4">
            <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-slate-900"></div>
                <span className="text-[10px] font-mono uppercase text-slate-400">Actual</span>
            </div>
            <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-slate-400"></div>
                <span className="text-[10px] font-mono uppercase text-slate-400">Forecast</span>
            </div>
        </div>
      </div>
      
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0f172a" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#0f172a" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis 
              dataKey="date" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fontFamily: 'monospace', fill: '#94a3b8' }}
              minTickGap={30}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fontFamily: 'monospace', fill: '#94a3b8' }}
            />
            <Tooltip 
              contentStyle={{ 
                borderRadius: '0px', 
                border: '1px solid #e2e8f0',
                fontFamily: 'monospace',
                fontSize: '11px',
                boxShadow: 'none'
              }}
            />
            <Area 
              type="monotone" 
              dataKey="actual" 
              stroke="#0f172a" 
              strokeWidth={1.5}
              fillOpacity={1} 
              fill="url(#colorActual)" 
            />
            <Area 
              type="monotone" 
              dataKey="forecast" 
              stroke="#94a3b8" 
              strokeWidth={1.5}
              strokeDasharray="5 5"
              fill="transparent"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
