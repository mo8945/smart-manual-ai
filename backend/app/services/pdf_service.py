import os
import shutil
from langchain_community.document_loaders import PyMuPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter

class PDFProcessingService:
    def __init__(self, vectorstore):
        self.vectorstore = vectorstore
        # 청킹 설정 (필요시 여기서 수정)
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000, 
            chunk_overlap=100
        )

    async def process_pdf(self, file):
        """PDF 파일을 받아서 텍스트 추출 후 벡터 DB에 저장"""
        os.makedirs("temp", exist_ok=True)
        file_path = f"temp/{file.filename}"
        
        try:
            # 1. 파일 임시 저장
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)

            # 2. 로드 및 분할
            loader = PyMuPDFLoader(file_path)
            documents = loader.load()
            docs = self.text_splitter.split_documents(documents)

            # 3. 벡터 DB 추가
            self.vectorstore.add_documents(docs)
            
            print(f"✅ PDF 학습 완료: {file.filename} ({len(docs)} chunks)")
            return len(docs)
            
        finally:
            # 4. 임시 파일 삭제
            if os.path.exists(file_path):
                os.remove(file_path)