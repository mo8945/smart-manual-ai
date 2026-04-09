// src/components/Sidebar.jsx
import React from 'react';

function Sidebar({ activeTab, setActiveTab }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>ROBOT AI</h2>
      </div>
      <nav className="menu-list">
        {/* 1. 메인 채팅 메뉴 */}
        <button 
          className={`menu-item ${activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => setActiveTab('chat')}
        >
          💬 스마트 챗봇
        </button>

        {/* 2. 신규 지식 추가 메뉴 (PDF 업로드 및 텍스트 기록) */}
        <button 
          className={`menu-item ${activeTab === 'add' ? 'active' : ''}`}
          onClick={() => setActiveTab('add')}
        >
          📥 데이터 추가
        </button>

        {/* 3. 기존 지식 모니터링 및 삭제 메뉴 */}
        <button 
          className={`menu-item ${activeTab === 'manage' ? 'active' : ''}`}
          onClick={() => setActiveTab('manage')}
        >
          ⚙️ 데이터 관리
        </button>
      </nav>

      {/* 사이드바 하단에 상태 표시 (선택 사항) */}
      <div className="sidebar-footer">
        <div className="status-badge">
          <span className="dot"></span> Online
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;