// src/components/ChatWindow.jsx
import React from 'react';

function ChatWindow({ chatLog, query, setQuery, handleSend, loading, chatWindowRef }) {
  return (
    <div className="chat-container">
      <header className="content-header">
        <h1>스마트 매뉴얼 챗봇</h1>
      </header>

      {/* 대화창 영역 */}
      <div className="chat-window" ref={chatWindowRef}>
        {chatLog.map((msg, index) => (
          <div key={index} className={`message-wrapper ${msg.role}`}>
            <div className={`message ${msg.role}`}>
              {/* 메시지 본문 */}
              <div className="message-content">{msg.content}</div>

              {/* ✅ AI 답변일 경우 참고 문헌(Sources) 표시 */}
              {msg.role === 'ai' && msg.sources && msg.sources.length > 0 && (
                <div className="sources-section">
                  <div className="sources-title">📍 참고 문헌</div>
                  <ul className="sources-list">
                    {msg.sources.map((src, i) => (
                      <li key={i} className="source-item">{src}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
        
        {/* 로딩 상태 표시 */}
        {loading && (
          <div className="message-wrapper ai">
            <div className="message ai">
              <div className="typing-indicator">분석 중...</div>
            </div>
          </div>
        )}
      </div>

      {/* 입력 영역 */}
      <div className="input-area">
        <input 
          value={query} 
          onChange={(e) => setQuery(e.target.value)} 
          onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
          placeholder="질문을 입력하세요..." 
          disabled={loading}
        />
        <button onClick={handleSend} disabled={loading || !query.trim()}>
          {loading ? "..." : "전송"}
        </button>
      </div>
    </div>
  );
}

export default ChatWindow;