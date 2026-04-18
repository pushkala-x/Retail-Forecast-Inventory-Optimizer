# Virtual Simulation Guide 🛠️

Since you do not have access to real retail company data, this guide explains how to use the built-in simulation to build your GitHub proof.

## Step 1: Data Generation
Run `python/data_generator.py`. This creates `retail_sales_data.csv`. 
**Proof to Capture**: 
- Screenshot of the first 20 rows of this CSV in Excel or VS Code.
- Screenshot of the terminal showing "Generated X records".

## Step 2: Exploratory Data Analysis (EDA)
Create a Jupyter Notebook and plot the following using the generated data:
1. **Sales Trends**: Line plot of total sales over time.
2. **Seasonality**: Boxplots of sales by Day of Week and Month.
3. **Promotion Impact**: Bar chart comparing sales on promo days vs. non-promo days.

## Step 3: Model Training
Run `python/forecasting_engine.py`. 
**Proof to Capture**:
- Terminal output showing the **MAE (Mean Absolute Error)** and **RMSE**.
- A plot of **Actual vs Predicted Sales** for a 30-day test period.

## Step 4: Optimization Run
Run `python/main.py`. This ties everything together and calculates the inventory metrics.
**Proof to Capture**:
- The `optimization_results.csv` file. Specifically, highlight a row where the status is **"Reorder"**.
- The `replenishment_summary.png` graph.

## Step 5: Live Dashboard Interaction
Launch the React dashboard:
```bash
npm run dev
```
**Proof to Capture**:
- Screen recording of you switching between different SKUs and seeing the forecast charts update.
- Screenshot of the **"Optimization & Replenishment Queue"** table showing "Critical" vs "Healthy" statuses.

## Step 6: GitHub Presentation
1. Upload all code files.
2. Upload the images captured above into an `images/` folder in your repo.
3. Use the generated `README.md` to link these images.
4. Pin the repository on your profile with the description: *"End-to-end retail forecasting system using ML and Ops Research for inventory optimization."*
