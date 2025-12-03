import pandas as pd
from processing.feature_engineering import load_and_engineer

def backtest_simple_ma_crossover(ticker, short_ma='MA_5', long_ma='MA_20'):
    """
    Menguji strategi Moving Average Crossover (MA Pendek memotong MA Panjang).
    """
    df_features = load_and_engineer(ticker)
    if df_features is None:
        return None
        
    df = df_features.copy()
    
    # 1. Menentukan Sinyal Trading (1 = Beli/Long, 0 = Jual/Tahan)
    df['Signal'] = 0.0
    # Jika MA Pendek > MA Panjang, sinyal Beli
    df.loc[df[short_ma] > df[long_ma], 'Signal'] = 1.0 
    
    # 2. Menghitung Posisi (Kapan terjadi Beli/Jual)
    # Perubahan dari 0 ke 1 adalah Beli, 1 ke 0 adalah Jual
    df['Position'] = df['Signal'].diff()

    # 3. Menghitung Return Strategi
    # Return Strategi = Daily Return * Posisi hari sebelumnya
    df['Strategy_Returns'] = df['returns'] * df['Signal'].shift(1)
    
    # 4. Kinerja Kumulatif
    df['Cumulative_Strategy_Returns'] = (1 + df['Strategy_Returns']).cumprod()
    df['Cumulative_Market_Returns'] = (1 + df['returns']).cumprod()
    
    # Metrik
    total_return = (df['Cumulative_Strategy_Returns'].iloc[-1] - 1) * 100
    
    print(f"[{ticker}] Backtest Selesai.")
    print(f"Total Return Strategi: {total_return:.2f}%")
    
    return df[['Close', 'returns', short_ma, long_ma, 'Position', 'Cumulative_Strategy_Returns', 'Cumulative_Market_Returns']]

# Contoh penggunaan (di Jupyter Lab)
# # backtest_msft = backtest_simple_ma_crossover('MSFT')
# # print(backtest_msft[['Position', 'Cumulative_Strategy_Returns']].tail(5))