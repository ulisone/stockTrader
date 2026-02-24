import axios from 'axios';
import type {
  Stock,
  StockListResponse,
  ChartDataResponse,
  PriceListResponse,
  SyncResponse,
} from '@/types/stock';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ===== 종목 API =====

export async function getStocks(
  market?: string,
  skip = 0,
  limit = 100
): Promise<StockListResponse> {
  const params = new URLSearchParams();
  if (market) params.append('market', market);
  params.append('skip', skip.toString());
  params.append('limit', limit.toString());

  const response = await api.get<StockListResponse>(`/stocks?${params}`);
  return response.data;
}

export async function searchStocks(query: string, limit = 20): Promise<Stock[]> {
  const response = await api.get<Stock[]>(`/stocks/search?q=${encodeURIComponent(query)}&limit=${limit}`);
  return response.data;
}

export async function getStock(code: string): Promise<Stock> {
  const response = await api.get<Stock>(`/stocks/${code}`);
  return response.data;
}

export async function syncStocks(market = 'ALL'): Promise<SyncResponse> {
  const response = await api.post<SyncResponse>(`/stocks/sync?market=${market}`);
  return response.data;
}

// ===== 시세 API =====

export async function getPrices(
  code: string,
  start?: string,
  end?: string,
  limit = 365
): Promise<PriceListResponse> {
  const params = new URLSearchParams();
  if (start) params.append('start', start);
  if (end) params.append('end', end);
  params.append('limit', limit.toString());

  const response = await api.get<PriceListResponse>(`/prices/${code}?${params}`);
  return response.data;
}

export async function getChartData(code: string, days = 365): Promise<ChartDataResponse> {
  const response = await api.get<ChartDataResponse>(`/prices/${code}/chart?days=${days}`);
  return response.data;
}

export async function syncPrices(code: string, days = 365): Promise<SyncResponse> {
  const response = await api.post<SyncResponse>(`/prices/${code}/sync?days=${days}`);
  return response.data;
}

export async function syncAllPrices(days = 30, limit = 10): Promise<SyncResponse> {
  const response = await api.post<SyncResponse>(`/prices/sync/all?days=${days}&limit=${limit}`);
  return response.data;
}

export default api;
