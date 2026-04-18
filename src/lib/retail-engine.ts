/**
 * Retail Analytics Engine (TypeScript Port)
 * Handles simulation, forecasting, and inventory optimization in the browser.
 */

export interface SalesData {
  date: string;
  storeId: string;
  itemId: string;
  category: string;
  price: number;
  qtySold: number;
  onPromo: boolean;
  stockoutFlag: boolean;
}

export interface InventoryStats {
  safetyStock: number;
  reorderPoint: number;
  eoq: number;
  currentOnHand: number;
  suggestedOrderQty: number;
  status: 'Reorder' | 'Healthy' | 'Critical';
}

export class RetailEngine {
  /**
   * Generates synthetic retail data for browser-side simulation.
   */
  static generateData(numDays: number = 365, numItems: number = 5): SalesData[] {
    const data: SalesData[] = [];
    const categories = ['Electronics', 'Grocery', 'Fashion', 'Pharmacy'];
    const now = new Date();
    
    for (let i = 0; i < numItems; i++) {
        const itemId = `SKU-${String(i + 1).padStart(3, '0')}`;
        const category = categories[i % categories.length];
        const price = Math.floor(Math.random() * 450) + 10;
        const baseDemand = Math.random() * 20 + 5;

        for (let d = 0; d < numDays; d++) {
            const date = new Date(now);
            date.setDate(date.getDate() - (numDays - d));
            
            const monthEffect = 1 + 0.3 * Math.sin(2 * Math.PI * (date.getMonth() + 1) / 12);
            const dowEffect = (date.getDay() === 0 || date.getDay() === 6) ? 1.3 : 0.8;
            const noise = (Math.random() - 0.5) * 5;
            
            const isPromo = Math.random() < 0.05;
            const promoEffect = isPromo ? 1.8 : 1.0;
            
            let qty = Math.max(0, Math.floor(baseDemand * monthEffect * dowEffect * promoEffect + noise));
            
            const isStockout = Math.random() < 0.02;
            if (isStockout) qty = Math.floor(qty * 0.1);

            data.push({
                date: date.toISOString().split('T')[0],
                storeId: 'STORE-01',
                itemId,
                category,
                price,
                qtySold: qty,
                onPromo: isPromo,
                stockoutFlag: isStockout
            });
        }
    }
    return data;
  }

  /**
   * Simple Moving Average (SMA) Forecast
   */
  static forecastSimple(history: SalesData[], horizon: number = 7): number[] {
    const last30Days = history.slice(-30).map(d => d.qtySold);
    const avg = last30Days.reduce((a, b) => a + b, 0) / last30Days.length;
    
    // Add some "simulated" trend/seasonality to the forecast
    return Array.from({ length: horizon }).map((_, i) => {
        const seasonality = 1 + 0.1 * Math.sin(i / 7);
        return Math.max(0, avg * seasonality + (Math.random() - 0.5) * 2);
    });
  }

  /**
   * Inventory Optimization Logic
   */
  static optimizeInventory(
    history: SalesData[],
    forecast: number[],
    leadTime: number = 7,
    onHand: number = 50,
    serviceLevel: number = 0.95
  ): InventoryStats {
    const qtyValues = history.map(d => d.qtySold);
    const mean = qtyValues.reduce((a, b) => a + b, 0) / qtyValues.length;
    const std = Math.sqrt(qtyValues.map(x => Math.pow(x - mean, 2)).reduce((a, b) => a + b, 0) / qtyValues.length);
    
    // Z-score for 95% is approx 1.645
    const z = 1.645; 
    
    const safetyStock = z * std * Math.sqrt(leadTime);
    const avgForecast = forecast.reduce((a, b) => a + b, 0) / forecast.length;
    const reorderPoint = (avgForecast * leadTime) + safetyStock;
    
    // EOQ simplified
    const annualDemand = avgForecast * 365;
    const orderingCost = 50;
    const unitPrice = history[0]?.price || 100;
    const holdingCost = unitPrice * 0.2;
    const eoq = Math.sqrt((2 * annualDemand * orderingCost) / holdingCost);
    
    let suggestedOrderQty = 0;
    let status: InventoryStats['status'] = 'Healthy';
    
    if (onHand <= reorderPoint * 0.5) status = 'Critical';
    else if (onHand <= reorderPoint) status = 'Reorder';
    
    if (status !== 'Healthy') {
        suggestedOrderQty = Math.max(eoq, reorderPoint - onHand);
    }
    
    return {
        safetyStock: Math.round(safetyStock),
        reorderPoint: Math.round(reorderPoint),
        eoq: Math.round(eoq),
        currentOnHand: onHand,
        suggestedOrderQty: Math.round(suggestedOrderQty),
        status
    };
  }
}
