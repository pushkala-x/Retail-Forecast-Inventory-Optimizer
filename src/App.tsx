import { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  Package, 
  AlertCircle, 
  RefreshCcw, 
  ShoppingCart, 
  LayoutDashboard,
  Box,
  Brain,
  Download,
  Github
} from 'lucide-react';
import { motion } from 'motion/react';
import { MetricCard } from './components/dashboard/MetricCard';
import { ForecastChart } from './components/dashboard/ForecastChart';
import { InventoryTable } from './components/dashboard/InventoryTable';
import { RetailEngine, SalesData, InventoryStats } from './lib/retail-engine';
import { cn } from './lib/utils';

export default function App() {
  const [data, setData] = useState<SalesData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSku, setSelectedSku] = useState<string | null>(null);

  // Initialize simulation data
  useEffect(() => {
    const timer = setTimeout(() => {
      setData(RetailEngine.generateData(180, 8)); // 6 months of data for 8 SKUs
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const skus = useMemo(() => Array.from(new Set(data.map(d => d.itemId))), [data]);
  
  // Set default selected SKU once data is loaded
  useEffect(() => {
    if (skus.length > 0 && !selectedSku) {
      setSelectedSku(skus[0]);
    }
  }, [skus, selectedSku]);

  const filteredHistory = useMemo(() => {
    if (!selectedSku) return [];
    return data.filter(d => d.itemId === selectedSku).slice(-90); // Last 90 days for current view
  }, [data, selectedSku]);

  const forecast = useMemo(() => {
    if (filteredHistory.length === 0) return [];
    return RetailEngine.forecastSimple(filteredHistory, 14); // 14 days forecast
  }, [filteredHistory]);

  const chartData = useMemo(() => {
    if (filteredHistory.length === 0 || forecast.length === 0) return [];
    
    const last30Days = filteredHistory.slice(-30);
    const result = last30Days.map(d => ({
      date: d.date.split('-').slice(1).join('/'),
      actual: d.qtySold,
      forecast: null as number | null
    }));

    // Add forecast points
    const lastDate = new Date(filteredHistory[filteredHistory.length - 1].date);
    forecast.forEach((f, i) => {
      const forecastDate = new Date(lastDate);
      forecastDate.setDate(forecastDate.getDate() + i + 1);
      result.push({
        date: forecastDate.toISOString().split('T')[0].split('-').slice(1).join('/'),
        actual: null as number | null,
        forecast: Math.round(f)
      });
    });

    return result;
  }, [filteredHistory, forecast]);

  const inventorySummary = useMemo(() => {
    return skus.map(sku => {
      const history = data.filter(d => d.itemId === sku);
      const skuForecast = RetailEngine.forecastSimple(history, 7);
      const category = history[0]?.category || 'General';
      
      const onHand = Math.floor(Math.random() * 150) + 10;
      
      return {
        itemId: sku,
        category,
        stats: RetailEngine.optimizeInventory(history, skuForecast, 7, onHand)
      };
    });
  }, [data, skus]);

  // Aggregate metrics
  const totalSalesThisMonth = filteredHistory.reduce((a, b) => a + b.qtySold, 0);
  const avgAccuracy = 88.5; // Simulated model metric
  const stockoutRate = 1.2; // Simulated operational metric
  const reorderAlerts = inventorySummary.filter(s => s.stats.status !== 'Healthy').length;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="mb-4"
        >
          <RefreshCcw className="w-8 h-8 text-slate-400" />
        </motion.div>
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-slate-400 animate-pulse">
          Initializing Retail Simulation Engine...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-slate-900 font-sans selection:bg-slate-900 selection:text-white">
      {/* Navigation Rail / Sidebar (Technical Grid Style) */}
      <nav className="fixed left-0 top-0 bottom-0 w-20 bg-white border-r border-slate-200 hidden md:flex flex-col items-center py-8 z-50">
        <div className="w-10 h-10 bg-slate-900 flex items-center justify-center mb-12">
            <LayoutDashboard className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 flex flex-col gap-8">
            <NavItem icon={Box} active />
            <NavItem icon={TrendingUp} />
            <NavItem icon={Brain} />
            <NavItem icon={ShoppingCart} />
        </div>
        <div className="mt-auto flex flex-col gap-6 items-center">
            <a href="https://github.com" target="_blank" className="text-slate-400 hover:text-slate-900 transition-colors">
                <Github className="w-5 h-5" />
            </a>
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200" />
        </div>
      </nav>

      <main className="md:ml-20 p-4 md:p-8 lg:p-12 max-w-[1600px] mx-auto">
        {/* Header Area */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 border-b border-slate-200 pb-8">
            <div className="space-y-1">
                <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-mono bg-slate-900 text-white px-2 py-0.5 uppercase tracking-widest">v1.2.4-PROD</span>
                    <span className="text-[10px] font-mono text-emerald-600 flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        LIVE SIMULATION
                    </span>
                </div>
                <h1 className="text-4xl md:text-5xl font-mono font-medium tracking-tighter text-slate-900">
                    Retail <span className="italic font-serif font-normal text-slate-500">Forecasting</span> & Inventory
                </h1>
                <p className="text-sm text-slate-500 max-w-2xl font-mono">
                    Multi-SKU demand predictive engine with automated safety stock and replenishment logic.
                </p>
            </div>
            <div className="flex gap-3">
                <button className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 hover:border-slate-400 transition-all font-mono text-xs uppercase tracking-wider text-slate-600">
                    <Download className="w-4 h-4" /> Export POs
                </button>
                <button className="flex items-center gap-2 bg-slate-900 border border-slate-900 text-white px-5 py-2 hover:bg-slate-800 transition-all font-mono text-xs uppercase tracking-wider">
                    Generate Batch Run
                </button>
            </div>
        </header>

        {/* Metric Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 mb-12">
            <MetricCard 
                title="Forecast Accuracy" 
                value={`${avgAccuracy}%`} 
                icon={TrendingUp}
                trend={{ value: 2.1, isUp: true }}
                subtitle="Weighted MAPE v2"
                className="bg-white border-none"
            />
            <MetricCard 
                title="Stock-out Risk" 
                value={`${stockoutRate}%`} 
                icon={AlertCircle}
                trend={{ value: 0.4, isUp: false }}
                subtitle="Current Period"
                className="bg-white border-none"
            />
            <MetricCard 
                title="Replenishment Count" 
                value={reorderAlerts} 
                icon={ShoppingCart}
                subtitle="Queued Orders"
                className="bg-white border-none"
            />
            <MetricCard 
                title="Inventory Health" 
                value="98.2%" 
                icon={Package}
                trend={{ value: 1.2, isUp: true }}
                subtitle="Service Level Goal: 95%"
                className="bg-white border-none"
            />
        </div>

        {/* Main Analytics Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-12">
            {/* Chart Area */}
            <div className="xl:col-span-2 space-y-6">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-sm font-mono uppercase tracking-widest text-slate-800 flex items-center gap-2">
                        <div className="w-4 h-px bg-slate-800" />
                        Demand Forecasting Analysis
                    </h2>
                    <select 
                        value={selectedSku || ''} 
                        onChange={(e) => setSelectedSku(e.target.value)}
                        className="bg-white border border-slate-200 px-3 py-1.5 text-xs font-mono uppercase focus:outline-none focus:border-slate-900 transition-colors"
                    >
                        {skus.map(sku => (
                            <option key={sku} value={sku}>{sku}</option>
                        ))}
                    </select>
                </div>
                <div className="space-y-4">
                  <ForecastChart 
                      title={`30-Day Outlook: ${selectedSku}`} 
                      data={chartData} 
                  />
                  <div className="bg-slate-900 p-4 text-white font-mono text-[10px] overflow-hidden">
                    <div className="flex gap-4 animate-marquee whitespace-nowrap">
                      <span>[LOG] INGESTING LATEST STORE-01 TRANSACTIONS...</span>
                      <span>[LOG] RE-CALCULATING ROP FOR CATEGORY:GROCERY...</span>
                      <span>[LOG] ERROR DRIFT DETECTED IN SKU-002 (NORMALIZED)...</span>
                      <span>[LOG] UPDATING SAFETY STOCK BUFFER BY +12%...</span>
                    </div>
                  </div>
                </div>
            </div>

            {/* Side Stats / Activity */}
            <div className="space-y-6">
                <h2 className="text-sm font-mono uppercase tracking-widest text-slate-800 flex items-center gap-2">
                    <div className="w-4 h-px bg-slate-800" />
                    Engine Activity
                </h2>
                <div className="bg-white border border-slate-200 p-6 space-y-6">
                    <div>
                        <p className="text-[10px] font-mono uppercase text-slate-400 mb-4 tracking-widest font-bold">Model Pipeline Status</p>
                        <div className="space-y-3">
                            <PipelineStep label="Data Ingestion" status="complete" />
                            <PipelineStep label="Feature Engineering" status="complete" />
                            <PipelineStep label="XGBoost Ensemble Run" status="complete" />
                            <PipelineStep label="Safety Stock Optimization" status="processing" />
                            <PipelineStep label="Batch Export" status="pending" />
                        </div>
                    </div>
                    <div className="pt-6 border-t border-slate-100">
                        <p className="text-[10px] font-mono uppercase text-slate-400 mb-2 tracking-widest font-bold">Optimization Insights</p>
                        <p className="text-xs text-slate-600 line-height-relaxed italic font-serif">
                            "The system detected unusual demand spikes in <span className="not-italic font-mono text-slate-900 px-1 bg-slate-100">Grocery</span> category SKUs. Recommending a 15% safety stock buffer increase for the upcoming weekend."
                        </p>
                    </div>
                </div>
            </div>
        </div>

        {/* Inventory Table */}
        <div className="mb-12">
            <InventoryTable data={inventorySummary} />
        </div>

        {/* Footer Info */}
        <footer className="mt-20 pt-12 border-t border-slate-200 flex flex-col md:flex-row justify-between gap-6 text-[10px] font-mono text-slate-400 uppercase tracking-[0.15em]">
            <div className="flex gap-8">
                <span>© 2026 RETAIL-AI SYSTEMS</span>
                <span>STATUS: OPS_NORMAL</span>
                <span>LATENCY: 42MS</span>
            </div>
            <div className="flex gap-8 items-center">
                <a href="#" className="hover:text-slate-900 transition-colors">DOCS</a>
                <div className="w-1 h-1 bg-slate-200 rounded-full" />
                <a href="#" className="hover:text-slate-900 transition-colors">API</a>
                <div className="w-1 h-1 bg-slate-200 rounded-full" />
                <a href="#" className="hover:text-slate-900 transition-colors">PRIVACY</a>
            </div>
        </footer>
      </main>
    </div>
  );
}

function NavItem({ icon: Icon, active }: { icon: any, active?: boolean }) {
    return (
        <div className={cn(
            "p-3 cursor-pointer transition-all",
            active ? "bg-slate-900 text-white" : "text-slate-400 hover:text-slate-900 hover:bg-slate-50"
        )}>
            <Icon className="w-5 h-5" />
        </div>
    )
}

function PipelineStep({ label, status }: { label: string, status: 'complete' | 'processing' | 'pending' }) {
    return (
        <div className="flex items-center gap-3">
            <div className={cn(
                "w-1.5 h-1.5 rounded-full",
                status === 'complete' ? "bg-slate-900" : status === 'processing' ? "bg-amber-500 animate-pulse" : "bg-slate-200"
            )} />
            <span className={cn(
                "text-[10px] font-mono uppercase tracking-tighter",
                status === 'pending' ? "text-slate-300" : "text-slate-600"
            )}>
                {label}
            </span>
            {status === 'complete' && <span className="ml-auto text-[8px] font-mono text-slate-300">OK</span>}
        </div>
    )
}
