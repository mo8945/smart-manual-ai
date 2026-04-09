1. 개요
배경: 방대한 매뉴얼 검색의 비효율성 개선 및 휘발되는 현장 노하우의 자산화.

목적: 검증된 내부 문서를 기반으로 답변 신뢰도를 확보하고 지식 관리의 편의성 제공.



2. 주요 기능
지식 기반 채팅: RAG 파이프라인을 통한 매뉴얼 검색 및 답변 근거(Source) 제시.

지식 이원화 관리:
- 정형 데이터(PDF): 파일 단위로 그룹화하여 전체 학습 및 일괄 삭제 지원.
- 비정형 데이터(경험): 사용자 입력 지식을 개별 건 단위로 검토 및 관리.

맥락 유지: 이전 대화 이력을 기억하여 연속적인 기술 문의 처리 가능.



3. 기술 스택
Frontend: React, Axios, CSS3

Backend: FastAPI, LangChain, OpenAI (GPT-4)

Database: ChromaDB (Vector Store)

DevOps: Docker, Docker Compose



4. 실행 방법
저장소 클론 및 backend/.env 파일에 OpenAI API Key 설정.

루트 폴더에서 명령어 실행:

Bash
docker-compose up -d --build
접속 정보:

Frontend: http://localhost:5173

Backend: http://localhost:8000



5. 성과 및 향후 계획
현직 엔지니어 사용성 테스트를 통한 UI/UX 피드백 반영.

파일 단위 관리 로직 구현으로 데이터 정제 효율성 향상.

향후 LLM을 활용한 지식 자동 요약 및 메타데이터 필터링 기능 고도화 예정.