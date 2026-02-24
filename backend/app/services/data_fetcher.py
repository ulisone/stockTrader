"""
PyKRX를 사용한 한국 주식 데이터 수집 서비스
"""
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import time

from pykrx import stock
import pandas as pd


class DataFetcher:
    """한국 주식 데이터 수집 클래스"""

    # API 요청 간 딜레이 (초) - Rate limiting 방지
    REQUEST_DELAY = 0.5

    @staticmethod
    def get_stock_list(market: str = "ALL") -> List[Dict]:
        """
        종목 목록 조회

        Args:
            market: KOSPI, KOSDAQ, KONEX, ALL

        Returns:
            종목 정보 리스트 [{code, name, market}, ...]
        """
        today = datetime.now().strftime("%Y%m%d")
        stocks = []

        markets = [market] if market != "ALL" else ["KOSPI", "KOSDAQ"]

        for mkt in markets:
            try:
                tickers = stock.get_market_ticker_list(today, market=mkt)
                for ticker in tickers:
                    name = stock.get_market_ticker_name(ticker)
                    stocks.append({
                        "code": ticker,
                        "name": name,
                        "market": mkt,
                    })
                time.sleep(DataFetcher.REQUEST_DELAY)
            except Exception as e:
                print(f"Error fetching {mkt} stocks: {e}")
                continue

        return stocks

    @staticmethod
    def get_ohlcv(
        code: str,
        start_date: Optional[str] = None,
        end_date: Optional[str] = None,
        days: int = 365
    ) -> pd.DataFrame:
        """
        종목의 OHLCV 데이터 조회

        Args:
            code: 종목코드 (예: 005930)
            start_date: 시작일 (YYYYMMDD)
            end_date: 종료일 (YYYYMMDD)
            days: start_date가 없을 경우 최근 N일

        Returns:
            DataFrame with columns: 시가, 고가, 저가, 종가, 거래량, 등락률
        """
        if end_date is None:
            end_date = datetime.now().strftime("%Y%m%d")

        if start_date is None:
            start = datetime.now() - timedelta(days=days)
            start_date = start.strftime("%Y%m%d")

        try:
            df = stock.get_market_ohlcv(start_date, end_date, code)
            time.sleep(DataFetcher.REQUEST_DELAY)
            return df
        except Exception as e:
            print(f"Error fetching OHLCV for {code}: {e}")
            return pd.DataFrame()

    @staticmethod
    def get_market_cap(code: str, date: Optional[str] = None) -> Optional[int]:
        """
        종목의 시가총액 조회

        Args:
            code: 종목코드
            date: 조회일 (YYYYMMDD)

        Returns:
            시가총액 (원)
        """
        if date is None:
            date = datetime.now().strftime("%Y%m%d")

        try:
            df = stock.get_market_cap(date, date, code)
            if not df.empty:
                return int(df.iloc[0]["시가총액"])
        except Exception as e:
            print(f"Error fetching market cap for {code}: {e}")

        return None

    @staticmethod
    def format_ohlcv_for_chart(df: pd.DataFrame) -> List[Dict]:
        """
        OHLCV DataFrame을 차트 데이터 형식으로 변환

        Args:
            df: PyKRX OHLCV DataFrame

        Returns:
            Lightweight Charts 형식의 데이터 리스트
        """
        if df.empty:
            return []

        candles = []
        for date, row in df.iterrows():
            candles.append({
                "time": date.strftime("%Y-%m-%d"),
                "open": float(row["시가"]),
                "high": float(row["고가"]),
                "low": float(row["저가"]),
                "close": float(row["종가"]),
            })

        return candles

    @staticmethod
    def format_volume_for_chart(df: pd.DataFrame) -> List[Dict]:
        """
        볼륨 데이터를 차트 형식으로 변환

        Args:
            df: PyKRX OHLCV DataFrame

        Returns:
            Lightweight Charts 볼륨 형식의 데이터 리스트
        """
        if df.empty:
            return []

        volumes = []
        prev_close = None

        for date, row in df.iterrows():
            close = float(row["종가"])
            # 상승: 빨강, 하락: 파랑
            color = "#ef5350" if prev_close is None or close >= prev_close else "#26a69a"

            volumes.append({
                "time": date.strftime("%Y-%m-%d"),
                "value": int(row["거래량"]),
                "color": color,
            })
            prev_close = close

        return volumes


# 싱글톤 인스턴스
data_fetcher = DataFetcher()
