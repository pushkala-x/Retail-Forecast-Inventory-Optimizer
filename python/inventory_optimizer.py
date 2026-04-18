import numpy as np
from scipy.stats import norm

class InventoryOptimizer:
    def __init__(self, service_level=0.95):
        self.service_level = service_level
        self.z_score = norm.ppf(service_level)

    def calculate_safety_stock(self, demand_std, lead_time):
        """
        SS = Z * std(demand) * sqrt(LT)
        """
        return self.z_score * demand_std * np.sqrt(lead_time)

    def calculate_reorder_point(self, avg_demand, lead_time, safety_stock):
        """
        ROP = (Avg Demand * Lead Time) + Safety Stock
        """
        return (avg_demand * lead_time) + safety_stock

    def calculate_eoq(self, annual_demand, ordering_cost, unit_cost, holding_rate=0.2):
        """
        Economic Order Quantity (EOQ) = sqrt( (2 * D * S) / H )
        D: Annual Demand
        S: Setup/Ordering Cost
        H: Holding Cost (unit_cost * rate)
        """
        holding_cost = unit_cost * holding_rate
        if holding_cost == 0:
            return 0
        return np.sqrt((2 * annual_demand * ordering_cost) / holding_cost)

    def optimize_inventory(self, forecast_demand, history_std, lead_time, unit_cost, on_hand):
        """
        Main optimization logic for a single SKU.
        """
        # Assume forecast_demand is per day, and we want to optimize for the lead time
        avg_daily_forecast = np.mean(forecast_demand)
        
        # Annual demand estimate
        annual_demand = avg_daily_forecast * 365
        
        # Setup costs (Assumed for simulation)
        ordering_cost = 50 
        
        ss = self.calculate_safety_stock(history_std, lead_time)
        rop = self.calculate_reorder_point(avg_daily_forecast, lead_time, ss)
        eoq = self.calculate_eoq(annual_demand, ordering_cost, unit_cost)
        
        # Recommendation
        suggested_order_qty = 0
        if on_hand <= rop:
            suggested_order_qty = max(eoq, rop - on_hand)
            
        return {
            'safety_stock': round(ss, 2),
            'reorder_point': round(rop, 2),
            'eoq': round(eoq, 2),
            'current_on_hand': on_hand,
            'suggested_order_qty': round(suggested_order_qty, 2),
            'status': 'Reorder' if suggested_order_qty > 0 else 'Healthy'
        }

if __name__ == "__main__":
    optimizer = InventoryOptimizer(service_level=0.95)
    # Simulation for 1 SKU
    res = optimizer.optimize_inventory(
        forecast_demand=[10, 12, 11, 13, 15], 
        history_std=3.5, 
        lead_time=7, 
        unit_cost=100, 
        on_hand=50
    )
    print("Optimization results:", res)
