"""
시세 관련 API 라우터
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from datetime import date
from typing import Optional

from ..database import get_db
from ..schemas import PriceResponse, PriceListResponse, ChartDataResponse, SyncResponse
from ..services.stock_service import stock_service

router = APIRouter(prefix="/prices", tags=["prices"])


@router.get("/{code}", response_model=PriceListResponse)
async def get_prices(
    code: str,
    start: Optional[date] = Query(None, description="시작일 (YYYY-MM-DD)"),
    end: Optional[date] = Query(None, description="종료일 (YYYY-MM-DD)"),
    limit: int = Query(365, ge=1, le=3650),
    db: Session = Depends(get_db),
):
    """종목 시세 조회"""
    stock = stock_service.get_stock_by_code(db, code)
    if not stock:
        raise HTTPException(status_code=404, detail="종목을 찾을 수 없습니다")

    prices = stock_service.get_prices(
        db, code, start_date=start, end_date=end, limit=limit
    )

    return PriceListResponse(
        code=stock.code,
        name=stock.name,
        total=len(prices),
        prices=[PriceResponse.model_validate(p) for p in prices],
    )


@router.get("/{code}/chart", response_model=ChartDataResponse)
async def get_chart_data(
    code: str,
    days: int = Query(365, ge=1, le=3650, description="조회 일수"),
    db: Session = Depends(get_db),
):
    """차트용 데이터 조회 (캔들 + 볼륨)"""
    chart_data = stock_service.get_chart_data(db, code, days=days)

    if not chart_data:
        raise HTTPException(status_code=404, detail="차트 데이터를 찾을 수 없습니다")

    return ChartDataResponse(**chart_data)


@router.get("/{code}/latest", response_model=PriceResponse)
async def get_latest_price(
    code: str,
    db: Session = Depends(get_db),
):
    """최신 시세 조회"""
    price = stock_service.get_latest_price(db, code)
    if not price:
        raise HTTPException(status_code=404, detail="시세 데이터를 찾을 수 없습니다")
    return PriceResponse.model_validate(price)


@router.post("/{code}/sync", response_model=SyncResponse)
async def sync_prices(
    code: str,
    days: int = Query(365, ge=1, le=3650, description="동기화할 일수"),
    db: Session = Depends(get_db),
):
    """특정 종목 시세 동기화"""
    stock = stock_service.get_stock_by_code(db, code)
    if not stock:
        raise HTTPException(status_code=404, detail="종목을 찾을 수 없습니다")

    try:
        count = stock_service.sync_prices(db, code, days=days)
        return SyncResponse(
            success=True,
            message=f"{stock.name}({code}) 시세 동기화 완료",
            count=count,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/sync/all", response_model=SyncResponse)
async def sync_all_prices(
    days: int = Query(30, ge=1, le=365, description="동기화할 일수"),
    limit: int = Query(10, ge=1, le=100, description="동기화할 종목 수"),
    db: Session = Depends(get_db),
):
    """전체 종목 시세 동기화 (시간 소요)"""
    stocks, _ = stock_service.get_all_stocks(db, limit=limit)

    if not stocks:
        raise HTTPException(status_code=404, detail="동기화할 종목이 없습니다. 먼저 종목 목록을 동기화하세요.")

    total_count = 0
    for stock in stocks:
        try:
            count = stock_service.sync_prices(db, stock.code, days=days)
            total_count += count
        except Exception as e:
            print(f"Error syncing {stock.code}: {e}")
            continue

    return SyncResponse(
        success=True,
        message=f"{len(stocks)}개 종목 시세 동기화 완료",
        count=total_count,
    )
