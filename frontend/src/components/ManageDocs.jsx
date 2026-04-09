// src/components/ManageDocs.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

function ManageDocs() {
  const [knowledgeList, setKnowledgeList] = useState([]);
  const [listLoading, setListLoading] = useState(false);
  const [subTab, setSubTab] = useState('pdf'); // 'pdf' 또는 'manual'

  const fetchKnowledge = async () => {
    setListLoading(true);
    try {
      const response = await axios.get('http://localhost:8000/knowledge_list');
      if (response.data.status === "success") {
        setKnowledgeList(response.data.data);
      }
    } catch (error) {
      console.error("로딩 실패:", error);
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => { fetchKnowledge(); }, []);

  // 1. PDF 데이터 그룹화 (파일 단위)
  const pdfFiles = knowledgeList
    .filter(item => item.source && item.source.toLowerCase().endsWith('.pdf'))
    .reduce((acc, item) => {
      if (!acc[item.source]) acc[item.source] = [];
      acc[item.source].push(item);
      return acc;
    }, {});

  // 2. 현장 지식 데이터 (개별 단위) - 소스에 .pdf가 없는 것들
  const manualInputs = knowledgeList.filter(item => 
    !item.source || !item.source.toLowerCase().endsWith('.pdf')
  );

  const handleDelete = async (ids, message) => {
    if (!window.confirm(message)) return;
    try {
      await Promise.all(ids.map(id => axios.delete(`http://localhost:8000/delete_knowledge/${id}`)));
      alert("삭제 완료");
      fetchKnowledge();
    } catch (e) { alert("삭제 실패"); }
  };

  return (
    <div className="manage-container">
      <header className="content-header"><h1>지식 베이스 관리</h1></header>
      
      {/* 서브 탭 메뉴 */}
      <div className="sub-tab-menu">
        <button className={subTab === 'pdf' ? 'active' : ''} onClick={() => setSubTab('pdf')}>📄 매뉴얼 파일 관리</button>
        <button className={subTab === 'manual' ? 'active' : ''} onClick={() => setSubTab('manual')}>✍️ 현장 지식 관리</button>
      </div>

      <div className="manage-content">
        {subTab === 'pdf' ? (
          <section className="list-section">
            <h3>파일 단위 관리</h3>
            <table className="knowledge-table">
              <thead><tr><th>파일명</th><th>조각 수</th><th>작업</th></tr></thead>
              <tbody>
                {Object.entries(pdfFiles).map(([name, items]) => (
                  <tr key={name}>
                    <td className="source-name">{name}</td>
                    <td>{items.length}개 조각</td>
                    <td><button className="del-btn-all" onClick={() => handleDelete(items.map(i=>i.id), "파일 전체를 삭제할까요?")}>전체 삭제</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : (
          <section className="list-section">
            <h3>개별 조치 기록 관리</h3>
            <table className="knowledge-table">
              <thead><tr><th>내용</th><th>작업</th></tr></thead>
              <tbody>
                {manualInputs.map(item => (
                  <tr key={item.id}>
                    <td className="manual-content">{item.content}</td>
                    <td><button className="del-btn" onClick={() => handleDelete([item.id], "이 기록을 삭제할까요?")}>삭제</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </div>
  );
}

export default ManageDocs;