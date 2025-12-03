import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from processing.feature_engineering import load_and_engineer

def detect_market_regimes(ticker, n_clusters=3):
    """
    Mengidentifikasi kondisi pasar (regime) menggunakan KMeans Clustering 
    berdasarkan Volatilitas dan Returns.
    """
    df_features = load_and_engineer(ticker)
    if df_features is None:
        return None
        
    # Memilih fitur untuk klustering
    features = df_features[['returns', 'Volatility_10D']].copy()
    
    # Normalisasi data
    scaler = StandardScaler()
    scaled_features = scaler.fit_transform(features)
    
    print(f"[{ticker}] Menjalankan KMeans dengan {n_clusters} cluster...")
    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    df_features['Regime'] = kmeans.fit_predict(scaled_features)
    
    print(f"[{ticker}] Deteksi Regime Selesai.")
    
    # Ringkasan Regime untuk penamaan (misal: Regime 0 adalah Bullish)
    regime_summary = df_features.groupby('Regime')[['returns', 'Volatility_10D']].mean()
    
    return df_features, regime_summary

# Contoh penggunaan (di Jupyter Lab)
# # df_regimes, summary = detect_market_regimes('MSFT')
# # print(summary)