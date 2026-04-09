# 1. 파이썬 베이스 이미지 설정
FROM python:3.10-slim

# 2. 작업 디렉토리 설정
WORKDIR /app

# 3. 필요한 라이브러리 설치를 위해 requirements.txt 복사
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 4. 코드 복사
COPY . .

# 5. 환경 변수 설정 (파이썬 경로 추가)
ENV PYTHONPATH=/app

# 6. 서버 실행
CMD ["python", "app/main.py"]