from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional, List


# ===== Stock Schemas =====

class StockBase(BaseModel):
    code: str
    name: str
    market: str
    sector: Optional[str] = None


class StockCreate(StockBase):
    pass


class StockResponse(StockBase):
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class StockListResponse(BaseModel):
    total: int
    items: List[StockResponse]


# ===== Price Schemas =====

class PriceBase(BaseModel):
    date: date
    open: Optional[float] = None
    high: Optional[float] = None
    low: Optional[float] = None
    close: Optional[float] = None
    volume: Optional[int] = None
    change_rate: Optional[float] = None


class PriceCreate(PriceBase):
    code: str


class PriceResponse(PriceBase):
    class Config:
        from_attributes = True


class PriceListResponse(BaseModel):
    code: str
    name: str
    total: int
    prices: List[PriceResponse]


# ===== Chart Data Schema (Lightweight Charts 형식) =====

class CandlestickData(BaseModel):
    """Lightweight Charts 캔들스틱 형식"""
    time: str  # YYYY-MM-DD
    open: float
    high: float
    low: float
    close: float


class VolumeData(BaseModel):
    """Lightweight Charts 볼륨 형식"""
    time: str
    value: int
    color: str


class ChartDataResponse(BaseModel):
    code: str
    name: str
    candles: List[CandlestickData]
    volumes: List[VolumeData]


# ===== Sync Response =====

class SyncResponse(BaseModel):
    success: bool
    message: str
    count: int = 0
