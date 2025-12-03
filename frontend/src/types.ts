export interface PricePoint {
  date: string;
  price: number;
  type: 'history' | 'forecast';
  lowerBound?: number;
  upperBound?: number;
}

export enum Recommendation {
  BUY = 'BELI',
  SELL = 'JUAL',
  HOLD = 'TAHAN',
  NEUTRAL = 'NETRAL'
}

export interface StockAnalysis {
  symbol: string;
  companyName: string;
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
  recommendation: Recommendation;
  technicalAnalysis: string;
  fundamentalSummary: string;
  keySupport: number;
  keyResistance: number;
  chartData: PricePoint[];
}