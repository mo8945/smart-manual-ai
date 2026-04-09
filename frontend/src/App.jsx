// src/App.jsx 전체 코드 (일부 생략 없이 보여드림)
import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import Sidebar from './components/Sidebar'
import ChatWindow from './components/ChatWindow'
import AddKnowledge from './components/AddKnowledge' // 새로 만들 컴포넌트
import ManageDocs from './components/ManageDocs'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState('chat')
  const [query, setQuery] = useState('')
  const [chatLog, setChatLog] = useState([])
  const [loading, setLoading] = useState(false)
  const [manualText, setManualText] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const chatWindowRef = useRef(null)

  useEffect(() => {
    if (chatWindowRef.current) {
      chatWindowRef.current.scrollTop = chatWindowRef.current.scrollHeight
    }
  }, [chatLog])

  const handleSend = async () => {
    if (!query.trim() || loading) return;
    setLoading(true);
    const userMsg = { role: 'user', content: query };
    const updatedLogWithUser = [...chatLog, userMsg];
    setChatLog(updatedLogWithUser);
    const currentQuery = query;
    setQuery('');

    try {
      const response = await axios.post('http://localhost:8000/chat', { query: currentQuery });
      const aiMsg = { 
        role: 'ai', 
        content: response.data.answer,
        sources: response.data.sources || [] 
      };
      setChatLog([...updatedLogWithUser, aiMsg]);
    } catch (error) {
      setChatLog([...updatedLogWithUser, { role: 'ai', content: "서버 연결에 실패했습니다." }]);
      console.log("에러발생", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async () => {
    if (!selectedFile) return alert("파일을 선택해주세요.");
    const formData = new FormData();
    formData.append('file', selectedFile);
    try {
      setLoading(true);
      await axios.post('http://localhost:8000/upload_pdf', formData);
      alert("매뉴얼 학습 완료!");
      setSelectedFile(null);
    } catch (error) {
      alert("파일 학습 실패");
      console.log("에러발생", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveKnowledge = async () => {
    if (!manualText.trim()) return alert("내용을 입력해주세요.");
    try {
      setLoading(true);
      await axios.post('http://localhost:8000/add_knowledge', { content: manualText });
      alert("지식 저장 완료!");
      setManualText('');
    } catch (error) {
      alert("저장 실패");
      console.log("에러발생", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-wrapper">
      <div className="layout-container">
        {/* Sidebar에서 메뉴를 3개로 구성: 채팅, 데이터 추가, 데이터 관리 */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        
        <main className="main-content">
          {activeTab === 'chat' && (
            <ChatWindow 
              chatLog={chatLog} 
              query={query} 
              setQuery={setQuery} 
              handleSend={handleSend} 
              loading={loading} 
              chatWindowRef={chatWindowRef} 
            />
          )}
          {activeTab === 'add' && (
            <AddKnowledge 
              manualText={manualText} 
              setManualText={setManualText} 
              handleFileUpload={handleFileUpload} 
              handleSaveKnowledge={handleSaveKnowledge} 
              setSelectedFile={setSelectedFile}
              selectedFile={selectedFile}
              loading={loading}
            />
          )}
          {activeTab === 'manage' && (
            <ManageDocs />
          )}
        </main>
      </div>
    </div>
  )
}

export default App;