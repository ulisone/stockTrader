'use client';

import { useWatchList } from '@/hooks/useWatchList';
import type { Stock } from '@/types/stock';

interface WatchListProps {
  onSelect: (stock: Stock) => void;
  selectedCode?: string;
}

export default function WatchList({ onSelect, selectedCode }: WatchListProps) {
  const { watchList, isLoaded, removeFromWatchList } = useWatchList();

  if (!isLoaded) {
    return (
      <div className="bg-[#1a1a2e] rounded-lg p-4">
        <h3 className="text-lg font-bold text-white mb-3">관심 종목</h3>
        <div className="text-gray-400 text-sm">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="bg-[#1a1a2e] rounded-lg p-4">
      <h3 className="text-lg font-bold text-white mb-3">
        관심 종목
        <span className="text-gray-400 text-sm font-normal ml-2">
          ({watchList.length})
        </span>
      </h3>

      {watchList.length === 0 ? (
        <div className="text-gray-400 text-sm py-4 text-center">
          관심 종목이 없습니다.
          <br />
          <span className="text-xs">종목 검색 후 ★ 버튼을 눌러 추가하세요</span>
        </div>
      ) : (
        <div className="space-y-1">
          {watchList.map((stock) => (
            <div
              key={stock.code}
              className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                selectedCode === stock.code
                  ? 'bg-blue-500/20 border border-blue-500/50'
                  : 'hover:bg-[#2a2a4a]'
              }`}
              onClick={() => onSelect(stock)}
            >
              <div className="flex-1">
                <div className="text-white font-medium text-sm">
                  {stock.name}
                </div>
                <div className="text-gray-400 text-xs">{stock.code}</div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`text-xs px-1.5 py-0.5 rounded ${
                    stock.market === 'KOSPI'
                      ? 'bg-blue-500/20 text-blue-400'
                      : 'bg-purple-500/20 text-purple-400'
                  }`}
                >
                  {stock.market}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFromWatchList(stock.code);
                  }}
                  className="p-1 text-yellow-500 hover:text-yellow-400 transition-colors"
                  title="관심 종목에서 제거"
                >
                  ★
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
