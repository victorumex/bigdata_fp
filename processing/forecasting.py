import pandas as pd
from statsmodels.tsa.arima.model import ARIMA
from processing.feature_engineering import load_and_engineer

def forecast_price_arima(ticker, steps=10):
    """
    Melakukan peramalan harga penutupan saham menggunakan model ARIMA.
    """
    df_features = load_and_engineer(ticker)
    if df_features is None:
        return None

    # Hanya menggunakan kolom 'Close' untuk model ARIMA
    series = df_features['Close']
    
    # Contoh Model ARIMA(p, d, q) - (Perlu tuning lebih lanjut)
    order = (5, 1, 0) 
    
    print(f"[{ticker}] Melatih model ARIMA{order} untuk {steps} langkah...")
    try:
        model = ARIMA(series, order=order)
        model_fit = model.fit()
        
        # Membuat prediksi n langkah ke depan
        forecast_array = model_fit.forecast(steps=steps)
        
        # Membuat DataFrame hasil prediksi
        last_date = series.index[-1]
        future_dates = pd.date_range(start=last_date, periods=steps + 1, closed='right')
        
        forecast_df = pd.DataFrame({'Predicted_Price': forecast_array.values}, index=future_dates)
        
        print(f"[{ticker}] Ramalan {steps} hari berhasil.")
        return forecast_df
        
    except Exception as e:
        print(f"[{ticker}] Gagal melatih model ARIMA: {e}")
        return None

# Contoh penggunaan (di Jupyter Lab)
# # forecast_aapl = forecast_price_arima('AAPL', steps=10)
# # print(forecast_aapl)