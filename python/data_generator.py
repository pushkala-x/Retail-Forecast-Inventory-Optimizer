import pandas as pd
import numpy as np
from datetime import datetime, timedelta

def generate_retail_data(num_days=730, num_items=10, num_stores=3):
    """
    Generates a synthetic retail dataset with seasonality, trends, and promotions.
    """
    np.random.seed(42)
    start_date = datetime(2023, 1, 1)
    date_range = [start_date + timedelta(days=x) for x in range(num_days)]
    
    data = []
    
    categories = ['Electronics', 'Grocery', 'Pharmacy', 'Fashion']
    items = [f"SKU_{i:03d}" for i in range(num_items)]
    item_categories = {item: np.random.choice(categories) for item in items}
    item_prices = {item: np.random.uniform(10, 500) for item in items}
    
    for store_id in range(num_stores):
        for item_id in items:
            # Base demand level for this SKU at this store
            base_demand = np.random.uniform(5, 50)
            
            for date in date_range:
                # Seasonality (Monthly)
                month_effect = 1 + 0.3 * np.sin(2 * np.pi * date.month / 12)
                
                # Day of Week effect (Higher on weekends)
                dow_effect = 1.2 if date.weekday() >= 5 else 0.8
                
                # Trend (Growth of 5% per year)
                years_since_start = (date - start_date).days / 365
                trend_effect = 1 + 0.05 * years_since_start
                
                # Random noise
                noise = np.random.normal(0, 2)
                
                # Promotion (5% chance of promo)
                is_on_promo = 1 if np.random.random() < 0.05 else 0
                promo_effect = 1.8 if is_on_promo else 1.0
                
                # Final Quantity Sold
                qty_sold = max(0, int(base_demand * month_effect * dow_effect * trend_effect * promo_effect + noise))
                
                # Stockout Simulation (3% chance of stockout)
                stockout_flag = 1 if np.random.random() < 0.03 else 0
                if stockout_flag:
                    qty_sold = int(qty_sold * 0.2) # Sales dropped due to stockout
                
                data.append({
                    'date': date,
                    'store_id': f"STORE_{store_id:02d}",
                    'item_id': item_id,
                    'category': item_categories[item_id],
                    'price': item_prices[item_id],
                    'qty_sold': qty_sold,
                    'on_promo': is_on_promo,
                    'stockout_flag': stockout_flag
                })
                
    df = pd.DataFrame(data)
    return df

if __name__ == "__main__":
    df = generate_retail_data()
    df.to_csv("retail_sales_data.csv", index=False)
    print("Synthetic data generated: retail_sales_data.csv")
    print(df.head())
