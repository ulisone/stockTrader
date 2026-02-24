from pathlib import Path

# 프로젝트 루트 디렉토리
BASE_DIR = Path(__file__).resolve().parent.parent

# 데이터베이스 설정
DATABASE_URL = f"sqlite:///{BASE_DIR}/stock.db"

# API 설정
API_V1_PREFIX = "/api"

# CORS 설정
CORS_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
