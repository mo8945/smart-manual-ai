from fastapi import FastAPI, HTTPException, Depends, UploadFile, File
from pydantic import BaseModel
from sqlalchemy.orm import Session
import uvicorn, os
from fastapi.middleware.cors import CORSMiddleware
from langchain_core.documents import Document
from langchain_openai import OpenAIEmbeddings
from langchain_chroma import Chroma
from dotenv import load_dotenv

# 내부 모듈 임포트
from app.services.rag_service import RobotRagService
from app.services.pdf_service import PDFProcessingService # 👈 새로 추가
from app.database.connection import engine, Base, get_db
from app.models.models import ChatLog

load_dotenv()

# 서버 시작 시 DB 테이블 자동 생성
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Industrial Robot Smart Manual API")

# --- 1. 공유 인프라 설정 ---
embeddings = OpenAIEmbeddings()
vectorstore = Chroma(
    collection_name="robot_manual",
    embedding_function=embeddings,
    persist_directory="./db/chroma"
)

# --- 2. 서비스 모듈 초기화 ---
rag_service = RobotRagService(vectorstore=vectorstore)
pdf_service = PDFProcessingService(vectorstore=vectorstore) # 👈 추가

# 요청 데이터 모델
class ChatRequest(BaseModel):
    query: str

class KnowledgeRequest(BaseModel):
    content: str

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def health_check():
    return {"status": "online", "message": "Robot RAG Service is running"}

@app.post("/chat")
async def chat_endpoint(request: ChatRequest, db: Session = Depends(get_db)):
    try:
        # 1. RAG 엔진을 통해 결과(답변 + 소스) 생성
        result = rag_service.get_response(request.query)
        
        # 2. DB에 대화 로그 저장
        new_log = ChatLog(
            user_query=request.query, 
            ai_response=result["answer"]
        )
        db.add(new_log)
        db.commit()
        db.refresh(new_log)
        
        # 3. 최종 응답 반환
        return {
            "answer": result["answer"],
            "sources": result["sources"],
            "log_id": new_log.id
        }
        
    except Exception as e:
        # 에러 발생 시 DB 작업 롤백 및 로그 출력
        db.rollback()
        print(f"❌ 채팅 에러 발생: {str(e)}")
        # 사용자에게 500 에러와 함께 상세 내용 전달
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")

@app.post("/add_knowledge")
async def add_knowledge(data: KnowledgeRequest):
    try:
        new_doc = Document(
            page_content=data.content,
            metadata={"source": "user_update"}
        )
        vectorstore.add_documents([new_doc])
        return {"status": "success"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.post("/upload_pdf")
async def upload_pdf_endpoint(file: UploadFile = File(...)):
    try:
        # ✅ 서비스 모듈로 로직 위임
        chunks_count = await pdf_service.process_pdf(file)
        return {"status": "success", "filename": file.filename, "chunks": chunks_count}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/knowledge_list")
async def get_knowledge_list():
    try:
        # 벡터 DB에서 모든 데이터 가져오기
        data = vectorstore.get()
        documents = []
        for i in range(len(data['ids'])):
            documents.append({
                "id": data['ids'][i],
                "content": data['documents'][i],
                "source": data['metadatas'][i].get("source", "Unknown")
            })
        return {"status": "success", "data": documents}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.delete("/delete_knowledge/{doc_id}")
async def delete_knowledge(doc_id: str):
    try:
        vectorstore.delete(ids=[doc_id])
        return {"status": "success", "message": f"ID {doc_id} 삭제 완료"}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)