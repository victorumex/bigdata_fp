import { StockAnalysis } from "../types";

// Arahkan ke Backend FastAPI lokal
const API_URL = "http://localhost:8000/api"; 

export const analyzeStock = async (symbol: string): Promise<StockAnalysis> => {
  try {
    // 1. Request data ke server FastAPI Anda
    const response = await fetch(`${API_URL}/analyze/${symbol}`);
    
    // 2. Cek jika server memberikan error (misal saham tidak ada di DB)
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.detail || "Gagal mengambil data dari server lokal.");
    }

    // 3. Ambil data JSON asli yang sudah diolah Python/FastAPI
    const data = await response.json();
    
    return data as StockAnalysis;

  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};