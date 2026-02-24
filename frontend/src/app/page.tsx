'use client';

import { useState, useCallback, useRef } from 'react';
import StockChart from '@/components/Chart/StockChart';
import StockSearch from '@/components/StockSearch';
import StockInfo from '@/components/StockInfo';
import WatchList from '@/components/WatchList';
import { useChartData, useSyncStocks, useSyncPrices } from '@/hooks/useStockData';
import type { Stock } from '@/types/stock';

export default function Home() {
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [chartDays, setChartDays] = useState(365);

  const { data: chartData, isLoading: chartLoading, refetch: refetchChart } = useChartData(
    selectedStock?.code || '',
    chartDays
  );

  const syncStocksMutation = useSyncStocks();
  const syncPricesMutation = useSyncPrices();

  // 이미 시세 동기화된 종목 코드 추적
  const syncedCodesRef = useRef<Set<string>>(new Set());

  const handleStockSelect = useCallback((stock: Stock) => {
    setSelectedStock(stock);

    // 최초 선택 시에만 시세 동기화 (이미 동기화된 종목은 건너뜀)
    if (!syncedCodesRef.current.has(stock.code)) {
      syncedCodesRef.current.add(stock.code);
      syncPricesMutation.mutate({ code: stock.code, days: chartDays });
    }
  }, [chartDays, syncPricesMutation]);

  const handleSyncComplete = () => {
    refetchChart();
  };

  const handleSyncStocks = async () => {
    try {
      await syncStocksMutation.mutateAsync('ALL');
    } catch (error) {
      console.error('종목 동기화 실패:', error);
    }
  };

  const periodOptions = [
    { label: '1개월', days: 30 },
    { label: '3개월', days: 90 },
    { label: '6개월', days: 180 },
    { label: '1년', days: 365 },
    { label: '2년', days: 730 },
  ];

  return (
    <div className="min-h-screen bg-[#0f0f1a] text-white">
      {/* 헤더 */}
      <header className="border-b border-gray-800 px-6 py-4">
        <div className="mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            <span className="text-blue-500">Stock</span>Trader
          </h1>

          <div className="flex items-center gap-4">
            {/* 종목 목록 동기화 버튼 */}
            <button
              onClick={handleSyncStocks}
              disabled={syncStocksMutation.isPending}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 rounded-lg text-sm transition-colors flex items-center gap-2"
            >
              {syncStocksMutation.isPending ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  종목 동기화 중...
                </>
              ) : (
                '종목 목록 동기화'
              )}
            </button>

            {/* 검색창 */}
            <div className="w-80">
              <StockSearch onSelect={handleStockSelect} />
            </div>
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-6">
          {/* 사이드바 - 관심 종목 */}
          <div className="lg:col-span-1 lg:max-w-[280px]">
            <WatchList
              onSelect={handleStockSelect}
              selectedCode={selectedStock?.code}
            />
          </div>

          {/* 메인 영역 - 차트 */}
          <div className="lg:col-span-5 space-y-4">
            {selectedStock ? (
              <>
                {/* 종목 정보 */}
                <StockInfo
                  code={selectedStock.code}
                  onSyncComplete={handleSyncComplete}
                />

                {/* 기간 선택 */}
                <div className="flex gap-2">
                  {periodOptions.map((option) => (
                    <button
                      key={option.days}
                      onClick={() => setChartDays(option.days)}
                      className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                        chartDays === option.days
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>

                {/* 차트 */}
                {chartLoading ? (
                  <div className="bg-[#1a1a2e] rounded-lg p-8 flex items-center justify-center h-[500px]">
                    <div className="text-center">
                      <svg className="animate-spin h-12 w-12 mx-auto mb-4 text-blue-500" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      <p className="text-gray-400">차트 데이터 로딩 중...</p>
                    </div>
                  </div>
                ) : chartData && chartData.candles.length > 0 ? (
                  <StockChart
                    candles={chartData.candles}
                    volumes={chartData.volumes}
                    name={chartData.name}
                    code={chartData.code}
                    showMA={true}
                    maPeriods={[5, 20, 60]}
                  />
                ) : (
                  <div className="bg-[#1a1a2e] rounded-lg p-8 text-center h-[500px] flex items-center justify-center">
                    <div>
                      <p className="text-gray-400 mb-4">
                        시세 데이터가 없습니다.
                      </p>
                      <p className="text-gray-500 text-sm">
                        위의 &quot;시세 갱신&quot; 버튼을 눌러 데이터를 동기화하세요.
                      </p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-[#1a1a2e] rounded-lg p-12 text-center h-[600px] flex items-center justify-center">
                <div>
                  <svg
                    className="w-24 h-24 mx-auto mb-6 text-gray-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                    />
                  </svg>
                  <h2 className="text-xl font-medium text-gray-300 mb-2">
                    종목을 선택하세요
                  </h2>
                  <p className="text-gray-500">
                    상단 검색창에서 종목을 검색하거나
                    <br />
                    왼쪽 관심 종목 목록에서 선택하세요
                  </p>

                  {syncStocksMutation.isSuccess && (
                    <p className="mt-4 text-green-400 text-sm">
                      종목 목록 동기화 완료! ({syncStocksMutation.data?.count}개)
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* 푸터 */}
      <footer className="border-t border-gray-800 px-6 py-4 mt-auto">
        <div className="text-center text-gray-500 text-sm">
          <p>Stock Trader - 한국 주식 차트 서비스</p>
          <p className="mt-1 text-xs">
            데이터 출처: PyKRX (비공식, 참고용)
          </p>
        </div>
      </footer>
    </div>
  );
}
