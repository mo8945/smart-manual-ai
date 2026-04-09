// src/components/AddKnowledge.jsx
import React from 'react';

function AddKnowledge({ manualText, setManualText, handleFileUpload, handleSaveKnowledge, setSelectedFile, selectedFile, loading }) {
  return (
    <div className="manage-container">
      <header className="content-header"><h1>지식 데이터 추가</h1></header>
      <div className="manage-content">
        <section className="manage-card">
          <h3>📄 새 매뉴얼 학습 (PDF)</h3>
          <div className="file-upload-wrapper">
            <input type="file" accept=".pdf" onChange={(e) => setSelectedFile(e.target.files[0])} />
            {selectedFile && <div className="file-info">📂 선택됨: {selectedFile.name}</div>}
          </div>
          <button className="action-btn" onClick={handleFileUpload} disabled={loading || !selectedFile}>
            {loading ? "학습 중..." : "매뉴얼 학습 시작"}
          </button>
        </section>

        <section className="manage-card">
          <h3>✍️ 현장 조치 기록 (경험 지식)</h3>
          <textarea 
            placeholder="예: 특정 가스켓 소음 발생 시 처리 루틴..."
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
          />
          <button className="action-btn" onClick={handleSaveKnowledge} disabled={loading || !manualText.trim()}>
            {loading ? "저장 중..." : "현장 지식 저장"}
          </button>
        </section>
      </div>
    </div>
  );
}

export default AddKnowledge;