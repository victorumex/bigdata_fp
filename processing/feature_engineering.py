import pandas as pd
from pymongo import MongoClient
import os

# --- Konfigurasi MongoDB (Ambil dari environment variables Docker Compose) ---
MONGO_HOST = os.environ.get("MONGO_HOST", "stock_prices_mongo")
MONGO_PORT = int(os.environ.get("MONGO_PORT", 27017))
MONGO_DB = os.environ.get("MONGO_DB", "stock_prices")
MONGO_COLLECTION = os.environ.get("MONGO_COLLECTION", "stock_prices")

def fetch_raw_data(ticker):
    """Mengambil data historis saham (OHLCV) dari MongoDB."""
    client = MongoClient(MONGO_HOST, MONGO_PORT)
    collection = client[MONGO_DB][MONGO_COLLECTION]
    
    # Ambil data untuk ticker spesifik, diurutkan berdasarkan tanggal
    data = list(collection.find({'ticker': ticker}).sort('datetime', 1))
    
    df = pd.DataFrame(data)
    if df.empty:
        return None
    
    # Pastikan 'datetime' adalah index dan diurutkan
    df['datetime'] = pd.to_datetime(df['datetime']).dt.normalize()
    df.set_index('datetime', inplace=True)
    df.drop(columns=['_id', 'ticker'], inplace=True) 
    
    return df.sort_index()


def build_features(df):
    """Menghitung indikator teknikal (Features) yang diperlukan."""
    
    # 1. Daily Returns
    df['returns'] = df['Close'].pct_change()
    
    # 2. Moving Averages (MA)
    df['MA_5'] = df['Close'].rolling(window=5).mean()
    df['MA_20'] = df['Close'].rolling(window=20).mean()
    
    # 3. Volatility (Menggunakan standar deviasi dari returns)
    df['Volatility_10D'] = df['returns'].rolling(window=10).std()
    
    # 4. Momentum (Change over 10 days)
    df['Momentum_10D'] = df['Close'].diff(periods=10)
    
    # Hapus baris yang mengandung NaN
    return df.dropna()

# Fungsi utilitas untuk memanggil data dan fitur (digunakan oleh modul lain)
def load_and_engineer(ticker):
    df_raw = fetch_raw_data(ticker)
    if df_raw is None:
        return None
    return build_features(df_raw)