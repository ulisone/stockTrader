from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from .config import CORS_ORIGINS, API_V1_PREFIX
from .database import init_db
from .routers import stocks, prices


@asynccontextmanager
async def lifespan(app: FastAPI):
    """앱 시작/종료 시 실행"""
    # 시작 시: DB 초기화
    init_db()
    yield
    # 종료 시: 정리 작업


app = FastAPI(
    title="Stock Trader API",
    description="한국 주식 시세 차트 서비스 API",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 라우터 등록
app.include_router(stocks.router, prefix=API_V1_PREFIX)
app.include_router(prices.router, prefix=API_V1_PREFIX)


@app.get("/")
async def root():
    return {
        "message": "Stock Trader API",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
