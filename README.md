# Stock Trader - 한국 주식 차트 서비스

한국 주식 시장(KOSPI, KOSDAQ)의 주가 차트와 기술적 분석 도구를 제공하는 웹 서비스입니다.

## 기술 스택

### Frontend
- **Next.js 16** - React 프레임워크 (App Router)
- **TypeScript** - 타입 안정성
- **Tailwind CSS** - 스타일링
- **Lightweight Charts** - TradingView 차트 라이브러리
- **React Query** - 서버 상태 관리

### Backend
- **FastAPI** - Python 웹 프레임워크
- **SQLAlchemy** - ORM
- **SQLite** - 데이터베이스
- **PyKRX** - 한국 주식 데이터 수집

## 주요 기능

- 캔들스틱 차트 (OHLCV)
- 볼륨 차트
- 이동평균선 (MA 5, 20, 60일)
- 종목 검색 (이름/코드)
- 관심 종목 (LocalStorage 저장)
- 시세 데이터 동기화

## 프로젝트 구조

```
stockTrader/
├── frontend/                # Next.js 앱
│   ├── src/
│   │   ├── app/            # 페이지
│   │   ├── components/     # React 컴포넌트
│   │   ├── hooks/          # Custom hooks
│   │   ├── lib/            # API 클라이언트
│   │   └── types/          # TypeScript 타입
│   └── package.json
│
├── backend/                 # FastAPI 앱
│   ├── app/
│   │   ├── main.py         # 앱 진입점
│   │   ├── models.py       # DB 모델
│   │   ├── schemas.py      # API 스키마
│   │   ├── routers/        # API 라우터
│   │   └── services/       # 비즈니스 로직
│   ├── requirements.txt
│   └── stock.db
│
└── README.md
```

## 설치 및 실행

### 1. 백엔드 설정

```bash
cd backend

# 가상환경 생성 및 활성화
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 패키지 설치
pip install -r requirements.txt

# 서버 실행
uvicorn app.main:app --reload --port 8000
```

### 2. 프론트엔드 설정

```bash
cd frontend

# 패키지 설치
npm install

# 개발 서버 실행
npm run dev
```

### 3. 접속

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## 사용 방법

### 1. 종목 목록 동기화

처음 실행 시 "종목 목록 동기화" 버튼을 클릭하여 KOSPI/KOSDAQ 종목 목록을 가져옵니다.

```bash
# 또는 API 직접 호출
curl -X POST http://localhost:8000/api/stocks/sync
```

### 2. 종목 검색 및 선택

상단 검색창에서 종목명 또는 코드를 입력하여 검색합니다.

### 3. 시세 데이터 동기화

종목 선택 후 "시세 갱신" 버튼을 클릭하여 주가 데이터를 가져옵니다.

```bash
# 또는 API 직접 호출 (삼성전자 예시)
curl -X POST http://localhost:8000/api/prices/005930/sync?days=365
```

### 4. 관심 종목 관리

종목 정보 영역의 ☆ 버튼을 클릭하여 관심 종목에 추가/제거할 수 있습니다.
관심 종목은 브라우저 LocalStorage에 저장됩니다.

## API 엔드포인트

### 종목 API

| 메서드 | 엔드포인트 | 설명 |
|--------|-----------|------|
| GET | `/api/stocks` | 종목 목록 조회 |
| GET | `/api/stocks/search?q={query}` | 종목 검색 |
| GET | `/api/stocks/{code}` | 종목 상세 조회 |
| POST | `/api/stocks/sync` | 종목 목록 동기화 |

### 시세 API

| 메서드 | 엔드포인트 | 설명 |
|--------|-----------|------|
| GET | `/api/prices/{code}` | 시세 조회 |
| GET | `/api/prices/{code}/chart` | 차트 데이터 조회 |
| POST | `/api/prices/{code}/sync` | 시세 동기화 |

## 주의사항

- PyKRX는 비공식 데이터 소스입니다. 투자 판단에는 공식 데이터를 사용하세요.
- 과도한 API 호출은 차단될 수 있습니다. 적절한 간격을 두고 동기화하세요.
- 전체 종목 시세 동기화는 상당한 시간이 소요됩니다.

## 라이선스

MIT License
