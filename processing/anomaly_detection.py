import pandas as pd
from scipy.stats import zscore
from sklearn.ensemble import IsolationForest
from processing.feature_engineering import load_and_engineer

def detect_volume_anomaly(ticker, threshold_zscore=3.0):
    """Mendeteksi anomali volume trading menggunakan Z-Score."""
    df_features = load_and_engineer(ticker)
    if df_features is None:
        return None
        
    df = df_features.copy()
    
    # Hitung Z-Score Volume (Volume yang jauh dari rata-rata)
    df['Volume_ZScore'] = zscore(df['Volume'])
    
    # Tandai sebagai Anomali jika Z-Score melebihi ambang batas
    df['Volume_Anomaly'] = (abs(df['Volume_ZScore']) > threshold_zscore)
    
    anomalies = df[df['Volume_Anomaly'] == True].copy()
    
    print(f"[{ticker}] Ditemukan {len(anomalies)} anomali volume (> {threshold_zscore} Z-Score).")
    return anomalies[['Volume', 'Volume_ZScore']]


def detect_price_anomaly_ml(ticker, contamination=0.01):
    """
    Mendeteksi anomali pergerakan harga menggunakan Isolation Forest (ML Unsupervised).
    Contamination=0.01 berarti kita mencari 1% data teraneh.
    """
    df_features = load_and_engineer(ticker)
    if df_features is None:
        return None

    # Menggunakan features: returns, Volatility, dan Volume
    features = df_features[['returns', 'Volatility_10D', 'Volume']].dropna()
    
    # Melatih model Isolation Forest
    model = IsolationForest(contamination=contamination, random_state=42)
    model.fit(features)
    
    # -1 menandakan outlier/anomali
    anomalies = df_features[model.predict(features) == -1].copy()
    
    print(f"[{ticker}] Ditemukan {len(anomalies)} anomali pergerakan harga (ML).")
    return anomalies

# Contoh penggunaan (di Jupyter Lab)
# # anomaly_data = detect_volume_anomaly('TSLA')
# # print(anomaly_data)