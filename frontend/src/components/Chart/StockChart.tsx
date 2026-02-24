'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import {
  createChart,
  ColorType,
  IChartApi,
  ISeriesApi,
  CandlestickSeries,
  HistogramSeries,
  LineSeries,
  CrosshairMode,
} from 'lightweight-charts';
import type { CandlestickData as ChartCandlestickData, VolumeData } from '@/types/stock';

interface StockChartProps {
  candles: ChartCandlestickData[];
  volumes: VolumeData[];
  name: string;
  code: string;
  showMA?: boolean;
  maPeriods?: number[];
}

// 이동평균 계산
function calculateMA(data: ChartCandlestickData[], period: number) {
  const result: { time: string; value: number }[] = [];

  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      continue;
    }

    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += data[i - j].close;
    }

    result.push({
      time: data[i].time,
      value: sum / period,
    });
  }

  return result;
}

// MA 색상
const MA_COLORS: Record<number, string> = {
  5: '#FF6B6B',
  20: '#4ECDC4',
  60: '#45B7D1',
  120: '#96CEB4',
};

// 차트 높이 계산 (뷰포트 기반)
function calculateChartHeight(): number {
  if (typeof window === 'undefined') return 500;
  // 헤더(68px) + 푸터(60px) + 종목정보(80px) + 기간버튼(50px) + 패딩(100px) + MA범례(30px)
  const reservedHeight = 388;
  const availableHeight = window.innerHeight - reservedHeight;
  // 최소 300px, 최대 800px
  return Math.max(300, Math.min(800, availableHeight));
}

export default function StockChart({
  candles,
  volumes,
  name,
  code,
  showMA = true,
  maPeriods = [5, 20, 60],
}: StockChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const candleSeriesRef = useRef<ISeriesApi<any> | null>(null);
  const [chartHeight, setChartHeight] = useState(500);

  const [currentPrice, setCurrentPrice] = useState<{
    open: number;
    high: number;
    low: number;
    close: number;
    time: string;
  } | null>(null);

  // 초기 높이 계산
  useEffect(() => {
    setChartHeight(calculateChartHeight());
  }, []);

  // 리사이즈 핸들러
  const handleResize = useCallback(() => {
    const newHeight = calculateChartHeight();
    setChartHeight(newHeight);

    if (chartContainerRef.current && chartRef.current) {
      chartRef.current.applyOptions({
        width: chartContainerRef.current.clientWidth,
        height: newHeight,
      });
    }
  }, []);

  useEffect(() => {
    if (!chartContainerRef.current || candles.length === 0) return;

    const currentHeight = calculateChartHeight();

    // 차트 생성
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#1a1a2e' },
        textColor: '#d1d4dc',
      },
      grid: {
        vertLines: { color: '#2B2B43' },
        horzLines: { color: '#2B2B43' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
      },
      rightPriceScale: {
        borderColor: '#2B2B43',
      },
      timeScale: {
        borderColor: '#2B2B43',
        timeVisible: true,
        secondsVisible: false,
      },
      width: chartContainerRef.current.clientWidth,
      height: currentHeight,
    });

    chartRef.current = chart;

    // 캔들스틱 시리즈 (v5 API)
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#ef5350',
      downColor: '#26a69a',
      borderUpColor: '#ef5350',
      borderDownColor: '#26a69a',
      wickUpColor: '#ef5350',
      wickDownColor: '#26a69a',
    });

    candleSeries.setData(candles.map(c => ({
      time: c.time,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    })));
    candleSeriesRef.current = candleSeries;

    // 볼륨 시리즈 (오버레이) - v5 API
    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: '',
    });

    volumeSeries.priceScale().applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0,
      },
    });

    volumeSeries.setData(volumes.map(v => ({
      time: v.time,
      value: v.value,
      color: v.color,
    })));

    // 이동평균선 - v5 API
    if (showMA) {
      maPeriods.forEach((period) => {
        if (candles.length >= period) {
          const maData = calculateMA(candles, period);
          const maSeries = chart.addSeries(LineSeries, {
            color: MA_COLORS[period] || '#888',
            lineWidth: 1,
            priceLineVisible: false,
            lastValueVisible: false,
          });
          maSeries.setData(maData);
        }
      });
    }

    // 크로스헤어 이벤트
    chart.subscribeCrosshairMove((param) => {
      if (param.time && param.seriesData.get(candleSeries)) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data = param.seriesData.get(candleSeries) as any;
        if (data && 'open' in data) {
          setCurrentPrice({
            open: data.open,
            high: data.high,
            low: data.low,
            close: data.close,
            time: param.time as string,
          });
        }
      }
    });

    // 차트를 데이터에 맞게 조정
    chart.timeScale().fitContent();

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [candles, volumes, showMA, maPeriods, handleResize]);

  // 최신 가격 정보
  const latestPrice = candles.length > 0 ? candles[candles.length - 1] : null;
  const prevClose = candles.length > 1 ? candles[candles.length - 2].close : latestPrice?.open || 0;
  const priceChange = latestPrice ? latestPrice.close - prevClose : 0;
  const priceChangePercent = prevClose ? (priceChange / prevClose) * 100 : 0;
  const isUp = priceChange >= 0;

  return (
    <div className="bg-[#1a1a2e] rounded-lg p-4 flex flex-col h-full">
      {/* 헤더 */}
      <div className="flex justify-between items-start mb-4 flex-shrink-0">
        <div>
          <h2 className="text-xl font-bold text-white">
            {name} <span className="text-gray-400 text-sm">({code})</span>
          </h2>
          {latestPrice && (
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold text-white">
                {latestPrice.close.toLocaleString()}
              </span>
              <span className={`text-sm ${isUp ? 'text-red-500' : 'text-green-500'}`}>
                {isUp ? '+' : ''}{priceChange.toLocaleString()} ({isUp ? '+' : ''}{priceChangePercent.toFixed(2)}%)
              </span>
            </div>
          )}
        </div>

        {/* 크로스헤어 정보 */}
        {currentPrice && (
          <div className="text-right text-sm">
            <div className="text-gray-400">{currentPrice.time}</div>
            <div className="grid grid-cols-4 gap-2 text-xs mt-1">
              <div>
                <span className="text-gray-500">시가 </span>
                <span className="text-white">{currentPrice.open.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-gray-500">고가 </span>
                <span className="text-red-400">{currentPrice.high.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-gray-500">저가 </span>
                <span className="text-green-400">{currentPrice.low.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-gray-500">종가 </span>
                <span className="text-white">{currentPrice.close.toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MA 범례 */}
      {showMA && (
        <div className="flex gap-4 mb-2 text-xs flex-shrink-0">
          {maPeriods.map((period) => (
            <div key={period} className="flex items-center gap-1">
              <div
                className="w-3 h-0.5"
                style={{ backgroundColor: MA_COLORS[period] }}
              />
              <span style={{ color: MA_COLORS[period] }}>MA{period}</span>
            </div>
          ))}
        </div>
      )}

      {/* 차트 컨테이너 */}
      <div
        ref={chartContainerRef}
        className="w-full flex-grow"
        style={{ minHeight: `${chartHeight}px` }}
      />
    </div>
  );
}
