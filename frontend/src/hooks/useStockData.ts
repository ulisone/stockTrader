'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getStocks,
  searchStocks,
  getStock,
  getChartData,
  syncStocks,
  syncPrices,
} from '@/lib/api';

// 종목 목록 조회
export function useStocks(market?: string, skip = 0, limit = 100) {
  return useQuery({
    queryKey: ['stocks', market, skip, limit],
    queryFn: () => getStocks(market, skip, limit),
  });
}

// 종목 검색
export function useSearchStocks(query: string, enabled = true) {
  return useQuery({
    queryKey: ['stocks', 'search', query],
    queryFn: () => searchStocks(query),
    enabled: enabled && query.length > 0,
  });
}

// 종목 상세
export function useStock(code: string) {
  return useQuery({
    queryKey: ['stock', code],
    queryFn: () => getStock(code),
    enabled: !!code,
  });
}

// 차트 데이터
export function useChartData(code: string, days = 365) {
  return useQuery({
    queryKey: ['chart', code, days],
    queryFn: () => getChartData(code, days),
    enabled: !!code,
    staleTime: 1000 * 60 * 5, // 5분
  });
}

// 종목 목록 동기화
export function useSyncStocks() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (market: string = 'ALL') => syncStocks(market),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stocks'] });
    },
  });
}

// 시세 동기화
export function useSyncPrices() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ code, days }: { code: string; days?: number }) =>
      syncPrices(code, days),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['chart', variables.code] });
    },
  });
}
