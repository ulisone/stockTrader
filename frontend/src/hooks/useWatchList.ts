'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Stock } from '@/types/stock';

const WATCHLIST_KEY = 'stock-trader-watchlist';
const WATCHLIST_EVENT = 'watchlist-updated';

export function useWatchList() {
  const [watchList, setWatchList] = useState<Stock[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // LocalStorage에서 불러오기
  const loadFromStorage = useCallback(() => {
    const stored = localStorage.getItem(WATCHLIST_KEY);
    if (stored) {
      try {
        setWatchList(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse watchlist:', e);
      }
    }
  }, []);

  // 초기 로드
  useEffect(() => {
    loadFromStorage();
    setIsLoaded(true);
  }, [loadFromStorage]);

  // 다른 컴포넌트에서 변경 시 동기화 (커스텀 이벤트 리스닝)
  useEffect(() => {
    const handleWatchListUpdate = () => {
      loadFromStorage();
    };

    window.addEventListener(WATCHLIST_EVENT, handleWatchListUpdate);
    return () => window.removeEventListener(WATCHLIST_EVENT, handleWatchListUpdate);
  }, [loadFromStorage]);

  // LocalStorage에 저장하고 이벤트 발생
  const saveToStorage = useCallback((newList: Stock[]) => {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(newList));
    // 다른 컴포넌트에 변경 알림 (비동기로 처리하여 렌더링 충돌 방지)
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent(WATCHLIST_EVENT));
    }, 0);
  }, []);

  // 관심 종목 추가
  const addToWatchList = useCallback((stock: Stock) => {
    setWatchList((prev) => {
      if (prev.some((s) => s.code === stock.code)) {
        return prev; // 이미 존재
      }
      const newList = [...prev, stock];
      saveToStorage(newList);
      return newList;
    });
  }, [saveToStorage]);

  // 관심 종목 제거
  const removeFromWatchList = useCallback((code: string) => {
    setWatchList((prev) => {
      const newList = prev.filter((s) => s.code !== code);
      saveToStorage(newList);
      return newList;
    });
  }, [saveToStorage]);

  // 관심 종목 여부 확인
  const isInWatchList = useCallback(
    (code: string) => watchList.some((s) => s.code === code),
    [watchList]
  );

  // 관심 종목 토글
  const toggleWatchList = useCallback(
    (stock: Stock) => {
      if (isInWatchList(stock.code)) {
        removeFromWatchList(stock.code);
      } else {
        addToWatchList(stock);
      }
    },
    [isInWatchList, addToWatchList, removeFromWatchList]
  );

  return {
    watchList,
    isLoaded,
    addToWatchList,
    removeFromWatchList,
    isInWatchList,
    toggleWatchList,
  };
}
