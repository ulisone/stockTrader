"""
주식 데이터 비즈니스 로직 서비스
"""
from datetime import datetime, date
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func

from ..models import Stock, DailyPrice
from ..schemas import StockCreate, PriceCreate
from .data_fetcher import data_fetcher


class StockService:
    """주식 서비스 클래스"""

    @staticmethod
    def get_all_stocks(
        db: Session,
        market: Optional[str] = None,
        skip: int = 0,
        limit: int = 100
    ) -> tuple[List[Stock], int]:
        """종목 목록 조회"""
        query = db.query(Stock)

        if market:
            query = query.filter(Stock.market == market)

        total = query.count()
        stocks = query.order_by(Stock.name).offset(skip).limit(limit).all()

        return stocks, total

    @staticmethod
    def get_stock_by_code(db: Session, code: str) -> Optional[Stock]:
        """종목코드로 조회"""
        return db.query(Stock).filter(Stock.code == code).first()

    @staticmethod
    def search_stocks(
        db: Session,
        query: str,
        limit: int = 20
    ) -> List[Stock]:
        """종목 검색 (이름 또는 코드)"""
        search_term = f"%{query}%"
        return db.query(Stock).filter(
            (Stock.name.like(search_term)) | (Stock.code.like(search_term))
        ).limit(limit).all()

    @staticmethod
    def sync_stock_list(db: Session, market: str = "ALL") -> int:
        """종목 목록 동기화"""
        stocks = data_fetcher.get_stock_list(market)
        count = 0

        for stock_data in stocks:
            existing = db.query(Stock).filter(Stock.code == stock_data["code"]).first()

            if existing:
                existing.name = stock_data["name"]
                existing.market = stock_data["market"]
                existing.updated_at = datetime.now()
            else:
                new_stock = Stock(
                    code=stock_data["code"],
                    name=stock_data["name"],
                    market=stock_data["market"],
                )
                db.add(new_stock)
                count += 1

        db.commit()
        return count

    @staticmethod
    def get_prices(
        db: Session,
        code: str,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None,
        limit: int = 365
    ) -> List[DailyPrice]:
        """시세 데이터 조회"""
        query = db.query(DailyPrice).filter(DailyPrice.code == code)

        if start_date:
            query = query.filter(DailyPrice.date >= start_date)
        if end_date:
            query = query.filter(DailyPrice.date <= end_date)

        return query.order_by(DailyPrice.date.asc()).limit(limit).all()

    @staticmethod
    def get_latest_price(db: Session, code: str) -> Optional[DailyPrice]:
        """최신 시세 조회"""
        return db.query(DailyPrice).filter(
            DailyPrice.code == code
        ).order_by(DailyPrice.date.desc()).first()

    @staticmethod
    def sync_prices(db: Session, code: str, days: int = 365) -> int:
        """종목 시세 동기화"""
        df = data_fetcher.get_ohlcv(code, days=days)

        if df.empty:
            return 0

        count = 0
        for dt, row in df.iterrows():
            price_date = dt.date() if hasattr(dt, 'date') else dt

            existing = db.query(DailyPrice).filter(
                DailyPrice.code == code,
                DailyPrice.date == price_date
            ).first()

            if existing:
                existing.open = float(row["시가"])
                existing.high = float(row["고가"])
                existing.low = float(row["저가"])
                existing.close = float(row["종가"])
                existing.volume = int(row["거래량"])
                existing.change_rate = float(row.get("등락률", 0))
            else:
                new_price = DailyPrice(
                    code=code,
                    date=price_date,
                    open=float(row["시가"]),
                    high=float(row["고가"]),
                    low=float(row["저가"]),
                    close=float(row["종가"]),
                    volume=int(row["거래량"]),
                    change_rate=float(row.get("등락률", 0)),
                )
                db.add(new_price)
                count += 1

        db.commit()
        return count

    @staticmethod
    def get_chart_data(db: Session, code: str, days: int = 365) -> dict:
        """차트용 데이터 조회 (캔들 + 볼륨)"""
        stock = StockService.get_stock_by_code(db, code)
        prices = StockService.get_prices(db, code, limit=days)

        if not stock or not prices:
            return None

        candles = []
        volumes = []
        prev_close = None

        for p in prices:
            candles.append({
                "time": p.date.strftime("%Y-%m-%d"),
                "open": p.open,
                "high": p.high,
                "low": p.low,
                "close": p.close,
            })

            color = "#ef5350" if prev_close is None or p.close >= prev_close else "#26a69a"
            volumes.append({
                "time": p.date.strftime("%Y-%m-%d"),
                "value": p.volume,
                "color": color,
            })
            prev_close = p.close

        return {
            "code": stock.code,
            "name": stock.name,
            "candles": candles,
            "volumes": volumes,
        }


# 싱글톤 인스턴스
stock_service = StockService()
