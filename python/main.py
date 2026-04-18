import pandas as pd
import numpy as np
from data_generator import generate_retail_data
from forecasting_engine import RetailForecaster
from inventory_optimizer import InventoryOptimizer
import matplotlib.pyplot as plt
import seaborn as sns
import os

def run_pipeline():
    print("=== [STARTING RETAIL OPTIMIZATION PIPELINE] ===")
    
    # 1. Data Generation
    if not os.path.exists("data"): os.makedirs("data")
    print("\nStage 1: Generating Synthetic Data...")
    df = generate_retail_data(num_days=730, num_items=12)
    df.to_csv("data/retail_sales.csv", index=False)
    print(f"Generated {len(df)} records across {df['item_id'].nunique()} SKUs.")

    # 2. Forecasting
    print("\nStage 2: Training Forecasting Models...")
    forecaster = RetailForecaster()
    mae, rmse = forecaster.train(df)
    
    # Generate a single forecast for demonstration
    last_date = df['date'].max()
    test_sku = df['item_id'].unique()[0]
    sku_data = df[df['item_id'] == test_sku].tail(60) # Last 60 days
    featured_sku_data = forecaster.create_features(sku_data)
    
    forecast_qty = forecaster.forecast(featured_sku_data.tail(1))[0]
    print(f"Sample Forecast for {test_sku}: {forecast_qty:.2f} units/day")

    # 3. Inventory Optimization
    print("\nStage 3: Running Inventory Optimization...")
    optimizer = InventoryOptimizer(service_level=0.95)
    
    results = []
    for sku in df['item_id'].unique():
        sku_df = df[df['item_id'] == sku]
        hist_std = sku_df['qty_sold'].std()
        
        # Forecast for this SKU (simplified for loop)
        sample_forecast = [forecast_qty] * 7 # 7 days forecast
        unit_cost = sku_df['price'].iloc[0]
        on_hand = np.random.randint(20, 100) # Simulating current stock
        
        opt = optimizer.optimize_inventory(
            forecast_demand=sample_forecast,
            history_std=hist_std,
            lead_time=7,
            unit_cost=unit_cost,
            on_hand=on_hand
        )
        opt['item_id'] = sku
        results.append(opt)
    
    opt_df = pd.DataFrame(results)
    opt_df.to_csv("data/optimization_results.csv", index=False)
    print("Optimization complete. Saving results to data/optimization_results.csv")
    
    # 4. Visualization (Summary Plot)
    plt.figure(figsize=(12, 6))
    sns.barplot(data=opt_df, x='item_id', y='suggested_order_qty', hue='status')
    plt.title("Suggested Replenishment Quantities by SKU")
    plt.xticks(rotation=45)
    plt.tight_layout()
    plt.savefig("data/replenishment_summary.png")
    print("Created summary visualization: data/replenishment_summary.png")

    print("\n=== [PIPELINE COMPLETED SUCCESSFULLY] ===")

if __name__ == "__main__":
    run_pipeline()
