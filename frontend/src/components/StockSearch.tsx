'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useSearchStocks } from '@/hooks/useStockData';
import type { Stock } from '@/types/stock';

interface StockSearchProps {
  onSelect: (stock: Stock) => void;
  placeholder?: string;
}

export default function StockSearch({
  onSelect,
  placeholder = '종목명 또는 코드 검색...',
}: StockSearchProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const { data: results, isLoading } = useSearchStocks(query, query.length > 0);

  // 결과 변경 시 선택 인덱스 리셋
  useEffect(() => {
    setSelectedIndex(-1);
  }, [results]);

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 선택된 항목으로 스크롤
  useEffect(() => {
    if (selectedIndex >= 0 && itemRefs.current[selectedIndex]) {
      itemRefs.current[selectedIndex]?.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth',
      });
    }
  }, [selectedIndex]);

  const handleSelect = useCallback((stock: Stock) => {
    onSelect(stock);
    setQuery('');
    setIsOpen(false);
    setSelectedIndex(-1);
  }, [onSelect]);

  // 키보드 이벤트 핸들러
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!results || results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < results.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && results[selectedIndex]) {
          handleSelect(results[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  }, [results, selectedIndex, handleSelect]);

  return (
    <div className="relative">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full px-4 py-2 pl-10 bg-[#2a2a4a] border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
        />
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>

      {/* 검색 결과 드롭다운 */}
      {isOpen && query.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-1 bg-[#2a2a4a] border border-gray-600 rounded-lg shadow-lg max-h-80 overflow-y-auto"
        >
          {isLoading ? (
            <div className="px-4 py-3 text-gray-400">검색 중...</div>
          ) : results && results.length > 0 ? (
            <>
              <div className="px-3 py-1.5 text-xs text-gray-500 border-b border-gray-700">
                ↑↓ 이동 · Enter 선택 · Esc 닫기
              </div>
              {results.map((stock, index) => (
                <button
                  key={stock.code}
                  ref={(el) => { itemRefs.current[index] = el; }}
                  onClick={() => handleSelect(stock)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full px-4 py-3 flex items-center justify-between transition-colors text-left ${
                    index === selectedIndex
                      ? 'bg-blue-500/30 border-l-2 border-blue-500'
                      : 'hover:bg-[#3a3a5a] border-l-2 border-transparent'
                  }`}
                >
                  <div>
                    <span className="text-white font-medium">{stock.name}</span>
                    <span className="text-gray-400 text-sm ml-2">({stock.code})</span>
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded ${
                      stock.market === 'KOSPI'
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'bg-purple-500/20 text-purple-400'
                    }`}
                  >
                    {stock.market}
                  </span>
                </button>
              ))}
            </>
          ) : (
            <div className="px-4 py-3 text-gray-400">검색 결과가 없습니다</div>
          )}
        </div>
      )}
    </div>
  );
}
