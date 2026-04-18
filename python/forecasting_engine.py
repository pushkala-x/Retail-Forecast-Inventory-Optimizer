import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error
import joblib

class RetailForecaster:
    def __init__(self, model_params=None):
        if model_params is None:
            model_params = {
                'n_estimators': 100,
                'max_depth': 10,
                'random_state': 42
            }
        self.model = RandomForestRegressor(**model_params)
        self.features = []

    def create_features(self, df):
        """
        Feature Engineering: Lags, Rolling averages, Calendar features.
        """
        df = df.sort_values(['store_id', 'item_id', 'date'])
        
        # Calendar features
        df['day_of_week'] = df['date'].dt.dayofweek
        df['month'] = df['date'].dt.month
        df['year'] = df['date'].dt.year
        df['is_weekend'] = df['day_of_week'].apply(lambda x: 1 if x >= 5 else 0)
        
        # Lags
        for lag in [1, 7, 14, 30]:
            df[f'qty_lag_{lag}'] = df.groupby(['store_id', 'item_id'])['qty_sold'].shift(lag)
            
        # Rolling means
        for window in [7, 30]:
            df[f'rolling_mean_{window}'] = df.groupby(['store_id', 'item_id'])['qty_sold'] \
                                            .transform(lambda x: x.shift(1).rolling(window).mean())
        
        return df.dropna()

    def train(self, df):
        """
        Trains the forecasting model.
        """
        df_featured = self.create_features(df)
        
        self.features = [
            'day_of_week', 'month', 'year', 'is_weekend', 'on_promo',
            'qty_lag_1', 'qty_lag_7', 'qty_lag_14', 'qty_lag_30',
            'rolling_mean_7', 'rolling_mean_30'
        ]
        
        X = df_featured[self.features]
        y = df_featured['qty_sold']
        
        # Simple time-based split
        split_date = df_featured['date'].max() - pd.Timedelta(days=30)
        train_idx = df_featured['date'] <= split_date
        test_idx = df_featured['date'] > split_date
        
        X_train, X_test = X[train_idx], X[test_idx]
        y_train, y_test = y[train_idx], y[test_idx]
        
        self.model.fit(X_train, y_train)
        
        predictions = self.model.predict(X_test)
        mae = mean_absolute_error(y_test, predictions)
        rmse = np.sqrt(mean_squared_error(y_test, predictions))
        
        print(f"Model trained. MAE: {mae:.2f}, RMSE: {rmse:.2f}")
        return mae, rmse

    def forecast(self, recent_data):
        """
        Generates forecast for the next period.
        """
        # In a real scenario, this would handle recursive forecasting
        # For this project, we'll simulate a 1-step forecast for demonstration
        X = recent_data[self.features]
        return self.model.predict(X)

    def save_model(self, path):
        joblib.dump({
            'model': self.model,
            'features': self.features
        }, path)

if __name__ == "__main__":
    from data_generator import generate_retail_data
    df = generate_retail_data()
    forecaster = RetailForecaster()
    forecaster.train(df)
    forecaster.save_model("retail_model.pkl")
