from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
import pandas as pd
import os
from processing.feature_engineering import build_features # Pakai modul Anda!

app = FastAPI()

# Setup CORS agar React bisa akses
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Konfigurasi DB
MONGO_URI = f"mongodb://{os.getenv('MONGO_HOST', 'stock_prices_mongo')}:27017"
client = MongoClient(MONGO_URI)
db = client[os.getenv('MONGO_DB', 'stock_prices')]
collection = db[os.getenv('MONGO_COLLECTION', 'stock_prices')]

@app.get("/api/stocks")
def get_available_stocks():
    """Mengambil daftar saham yang ada di DB"""
    tickers = collection.distinct("ticker")
    return {"tickers": tickers}

@app.get("/api/analyze/{ticker}")
def analyze_stock(ticker: str):
    """Mengambil data, analisis, dan format untuk React"""
    # 1. Ambil Data dari Mongo
    data = list(collection.find({"ticker": ticker}).sort("datetime", 1))
    if not data:
        raise HTTPException(status_code=404, detail="Saham tidak ditemukan")

    df = pd.DataFrame(data)
    df['datetime'] = pd.to_datetime(df['datetime'])
    df.set_index('datetime', inplace=True)
    
    # 2. Lakukan Feature Engineering (Analisis)
    # Menggunakan logic Anda yang sudah ada
    df = build_features(df)
    
    # 3. Format Data untuk Chart React (Recharts)
    # Kita ambil 30 hari terakhir untuk chart
    recent_data = df.tail(30).reset_index()
    
    chart_data = []
    for _, row in recent_data.iterrows():
        chart_data.append({
            "date": row['datetime'].strftime('%Y-%m-%d'),
            "price": row['Close'],
            "type": "history"
        })
        
    # 4. Simulasi Prediksi Sederhana (Gantinya Gemini sementara)
    # Di real case, Anda bisa panggil modul forecasting.py disini
    last_price = df['Close'].iloc[-1]
    last_date = df.index[-1]
    
    # Dummy forecast (bisa diganti model ARIMA Anda)
    for i in range(1, 8):
        future_date = last_date + pd.Timedelta(days=i)
        predicted_price = last_price * (1 + (0.005 * i)) # Naik 0.5% per hari (contoh)
        chart_data.append({
            "date": future_date.strftime('%Y-%m-%d'),
            "price": predicted_price,
            "type": "forecast",
            "lowerBound": predicted_price * 0.95,
            "upperBound": predicted_price * 1.05
        })

    # 5. Return Response sesuai format Frontend
    return {
        "symbol": ticker,
        "companyName": f"{ticker} Corp (Data Real)",
        "currentPrice": last_price,
        "priceChange": df['Close'].diff().iloc[-1],
        "priceChangePercent": df['returns'].iloc[-1] * 100,
        "recommendation": "BELI" if df['MA_5'].iloc[-1] > df['MA_20'].iloc[-1] else "JUAL",
        "technicalAnalysis": f"Volatilitas 10-hari: {df['Volatility_10D'].iloc[-1]:.4f}. Momentum: {df['Momentum_10D'].iloc[-1]:.2f}",
        "fundamentalSummary": "Data diambil langsung dari pipeline Big Data MongoDB.",
        "keySupport": df['Low'].tail(30).min(),
        "keyResistance": df['High'].tail(30).max(),
        "chartData": chart_data
    }