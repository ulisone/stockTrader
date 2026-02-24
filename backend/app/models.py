from sqlalchemy import Column, String, Text, Float, Integer, Date, DateTime, ForeignKey, Index
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base


class Stock(Base):
    """종목 정보 모델"""
    __tablename__ = "stocks"

    code = Column(String(10), primary_key=True, index=True)  # 종목코드
    name = Column(String(100), nullable=False)  # 종목명
    market = Column(String(10), nullable=False)  # KOSPI, KOSDAQ
    sector = Column(String(100), nullable=True)  # 업종
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # 관계
    prices = relationship("DailyPrice", back_populates="stock", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Stock(code={self.code}, name={self.name})>"


class DailyPrice(Base):
    """일별 시세 모델"""
    __tablename__ = "daily_prices"

    id = Column(Integer, primary_key=True, autoincrement=True)
    code = Column(String(10), ForeignKey("stocks.code"), nullable=False)
    date = Column(Date, nullable=False)
    open = Column(Float)  # 시가
    high = Column(Float)  # 고가
    low = Column(Float)  # 저가
    close = Column(Float)  # 종가
    volume = Column(Integer)  # 거래량
    change_rate = Column(Float)  # 등락률

    # 관계
    stock = relationship("Stock", back_populates="prices")

    # 복합 유니크 인덱스
    __table_args__ = (
        Index("idx_daily_prices_code_date", "code", "date", unique=True),
    )

    def __repr__(self):
        return f"<DailyPrice(code={self.code}, date={self.date}, close={self.close})>"
