'use client';

import { useStock, useSyncPrices } from '@/hooks/useStockData';
import { useWatchList } from '@/hooks/useWatchList';
import type { Stock } from '@/types/stock';

interface StockInfoProps {
  code: string;
  onSyncComplete?: () => void;
}

export default function StockInfo({ code, onSyncComplete }: StockInfoProps) {
  const { data: stock, isLoading } = useStock(code);
  const { isInWatchList, toggleWatchList } = useWatchList();
  const syncMutation = useSyncPrices();

  const handleSync = async () => {
    try {
      await syncMutation.mutateAsync({ code, days: 365 });
      onSyncComplete?.();
    } catch (error) {
      console.error('시세 동기화 실패:', error);
    }
  };

  if (isLoading || !stock) {
    return (
      <div className="bg-[#1a1a2e] rounded-lg p-4 animate-pulse">
        <div className="h-6 bg-gray-700 rounded w-1/2 mb-2" />
        <div className="h-4 bg-gray-700 rounded w-1/3" />
      </div>
    );
  }

  const inWatchList = isInWatchList(stock.code);

  return (
    <div className="bg-[#1a1a2e] rounded-lg p-4">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white">{stock.name}</h2>
            <span
              className={`text-xs px-2 py-0.5 rounded ${
                stock.market === 'KOSPI'
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'bg-purple-500/20 text-purple-400'
              }`}
            >
              {stock.market}
            </span>
          </div>
          <div className="text-gray-400 text-sm mt-1">
            {stock.code}
            {stock.sector && <span className="ml-2">| {stock.sector}</span>}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* 관심 종목 토글 */}
          <button
            onClick={() => toggleWatchList(stock as Stock)}
            className={`p-2 rounded-lg transition-colors ${
              inWatchList
                ? 'text-yellow-500 bg-yellow-500/10'
                : 'text-gray-400 hover:text-yellow-500 hover:bg-yellow-500/10'
            }`}
            title={inWatchList ? '관심 종목에서 제거' : '관심 종목에 추가'}
          >
            {inWatchList ? '★' : '☆'}
          </button>

          {/* 시세 동기화 */}
          <button
            onClick={handleSync}
            disabled={syncMutation.isPending}
            className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-600 text-white text-sm rounded-lg transition-colors flex items-center gap-1"
          >
            {syncMutation.isPending ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                동기화 중...
              </>
            ) : (
              <>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                시세 갱신
              </>
            )}
          </button>
        </div>
      </div>

      {syncMutation.isSuccess && (
        <div className="mt-2 text-green-400 text-sm">
          시세 동기화 완료 ({syncMutation.data?.count}개 데이터 추가)
        </div>
      )}

      {syncMutation.isError && (
        <div className="mt-2 text-red-400 text-sm">
          시세 동기화 실패. 다시 시도해주세요.
        </div>
      )}
    </div>
  );
}
