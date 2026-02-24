// 종목 정보
export interface Stock {
  code: string;
  name: string;
  market: string;
  sector?: string;
  updated_at?: string;
}

export interface StockListResponse {
  total: number;
  items: Stock[];
}

// 시세 정보
export interface Price {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  change_rate?: number;
}

export interface PriceListResponse {
  code: string;
  name: string;
  total: number;
  prices: Price[];
}

// 차트 데이터 (Lightweight Charts 형식)
export interface CandlestickData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface VolumeData {
  time: string;
  value: number;
  color: string;
}

export interface ChartDataResponse {
  code: string;
  name: string;
  candles: CandlestickData[];
  volumes: VolumeData[];
}

// 동기화 응답
export interface SyncResponse {
  success: boolean;
  message: string;
  count: number;
}

// 기술적 지표 데이터
export interface IndicatorData {
  time: string;
  value: number;
}

export interface MACDData {
  time: string;
  macd: number;
  signal: number;
  histogram: number;
}
