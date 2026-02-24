"""
종목 관련 API 라우터
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional

from ..database import get_db
from ..schemas import StockResponse, StockListResponse, SyncResponse
from ..services.stock_service import stock_service

router = APIRouter(prefix="/stocks", tags=["stocks"])


@router.get("", response_model=StockListResponse)
async def get_stocks(
    market: Optional[str] = Query(None, description="시장 필터 (KOSPI, KOSDAQ)"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: Session = Depends(get_db),
):
    """종목 목록 조회"""
    stocks, total = stock_service.get_all_stocks(db, market=market, skip=skip, limit=limit)
    return StockListResponse(
        total=total,
        items=[StockResponse.model_validate(s) for s in stocks],
    )


@router.get("/search", response_model=list[StockResponse])
async def search_stocks(
    q: str = Query(..., min_length=1, description="검색어 (종목명 또는 코드)"),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """종목 검색"""
    stocks = stock_service.search_stocks(db, query=q, limit=limit)
    return [StockResponse.model_validate(s) for s in stocks]


@router.get("/{code}", response_model=StockResponse)
async def get_stock(
    code: str,
    db: Session = Depends(get_db),
):
    """종목 상세 조회"""
    stock = stock_service.get_stock_by_code(db, code)
    if not stock:
        raise HTTPException(status_code=404, detail="종목을 찾을 수 없습니다")
    return StockResponse.model_validate(stock)


@router.post("/sync", response_model=SyncResponse)
async def sync_stocks(
    market: str = Query("ALL", description="동기화할 시장 (KOSPI, KOSDAQ, ALL)"),
    db: Session = Depends(get_db),
):
    """종목 목록 동기화 (PyKRX에서 가져오기)"""
    try:
        count = stock_service.sync_stock_list(db, market=market)
        return SyncResponse(
            success=True,
            message=f"{market} 종목 목록 동기화 완료",
            count=count,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
