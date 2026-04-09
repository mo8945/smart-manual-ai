import os
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from langchain_community.chat_message_histories import ChatMessageHistory # ✅ 작동 확인된 임포트
from app.core.prompts import ROBOT_REPAIR_PROMPT

class RobotRagService:
    def __init__(self, vectorstore):
        self.vector_db = vectorstore
        self.llm = ChatOpenAI(model="gpt-4o", temperature=0)
        
        # ✅ 1. 대화 기록 저장소 생성
        self.history = ChatMessageHistory()
        
        # ✅ 2. 프롬프트 구성 (이전 대화 맥락 포함)
        self.prompt = ChatPromptTemplate.from_template("""
        당신은 산업용 로봇 수리 전문가입니다. 아래 제공된 [문서 내용]과 [이전 대화 기록]을 참고하여 사용자의 질문에 답변하세요.
        
        [이전 대화 기록]
        {chat_history}
        
        [문서 내용]
        {context}
        
        질문: {question}
        답변:""")

    def _get_history_text(self):
        """저장된 메시지들을 텍스트로 변환 (최근 6개 메시지만 유지)"""
        messages = self.history.messages[-6:] # 너무 길어지면 토큰 낭비라 최근 것만
        return "\n".join([f"{'사용자' if m.type == 'human' else 'AI'}: {m.content}" for m in messages])

    def get_response(self, query):
        # 리트리버 설정
        retriever = self.vector_db.as_retriever(search_kwargs={"k": 3})
        docs = retriever.invoke(query)
        sources = list(set([os.path.basename(d.metadata.get("source", "Unknown")) for d in docs]))

        # ✅ 3. 현재까지의 대화 기록 가져오기
        chat_history_text = self._get_history_text()

        # ✅ 4. LCEL 체인 구성
        rag_chain = (
            {
                "context": retriever, 
                "question": RunnablePassthrough(),
                "chat_history": lambda x: chat_history_text # 히스토리 주입
            }
            | self.prompt
            | self.llm
            | StrOutputParser()
        )

        answer = rag_chain.invoke(query)
        
        # ✅ 5. 새로운 대화를 히스토리에 저장
        self.history.add_user_message(query)
        self.history.add_ai_message(answer)

        return {
            "answer": answer,
            "sources": sources
        }