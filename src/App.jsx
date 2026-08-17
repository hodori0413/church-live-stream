import { useState, useEffect } from 'react';
import ReactPlayer from 'react-player';
import { Users, Video, LogOut } from 'lucide-react';
import { db, ref, onValue, set, onDisconnect, remove, isConfigured } from './firebase';
import './index.css';

function App() {
  const [nickname, setNickname] = useState('');
  const [isJoined, setIsJoined] = useState(false);
  const [viewers, setViewers] = useState([]);
  const [userId, setUserId] = useState(null);

  // 테스트용 HLS 스트림 (추후 Mux나 AWS IVS, YouTube 실시간 스트림 URL로 변경)
  const streamUrl = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";

  useEffect(() => {
    if (!isJoined || !isConfigured) return;

    const viewersRef = ref(db, 'viewers');
    
    const unsubscribe = onValue(viewersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const viewerList = Object.entries(data).map(([id, info]) => ({
          id,
          ...info
        }));
        setViewers(viewerList);
      } else {
        setViewers([]);
      }
    });

    return () => unsubscribe();
  }, [isJoined]);

  const handleJoin = (e) => {
    e.preventDefault();
    if (!nickname.trim()) return;

    if (!isConfigured) {
      // Firebase 설정이 안되어 있을 경우 (데모 모드)
      setIsJoined(true);
      setViewers([{ id: 'mock', name: nickname, joinedAt: Date.now() }]);
      return;
    }

    const newUserId = Date.now().toString(); // 간단한 고유 ID 생성
    setUserId(newUserId);
    
    const userRef = ref(db, `viewers/${newUserId}`);
    
    // 사용자를 온라인 상태로 설정
    set(userRef, {
      name: nickname,
      joinedAt: Date.now()
    });

    // 브라우저 닫기/새로고침 시 오프라인 처리
    onDisconnect(userRef).remove();
    
    setIsJoined(true);
  };

  const handleLeave = () => {
    if (isConfigured && userId) {
      const userRef = ref(db, `viewers/${userId}`);
      remove(userRef); // Firebase에서 데이터 삭제
    }
    setIsJoined(false);
    setNickname('');
    setUserId(null);
  };

  if (!isJoined) {
    return (
      <div className="modal-overlay">
        <div className="glass-panel login-modal animate-in">
          <h2>예배에 오신 것을 환영합니다</h2>
          <p>참석 확인을 위해 이름을 입력해주세요</p>
          {!isConfigured && (
            <p style={{color: '#fbbf24', fontSize: '0.875rem', marginTop: '-1.5rem', marginBottom: '1.5rem', lineHeight: '1.4'}}>
              * 현재 데이터베이스가 연결되지 않아 접속자 목록이 공유되지 않는 <strong>테스트 모드</strong>입니다.
            </p>
          )}
          <form onSubmit={handleJoin} className="input-group">
            <input 
              type="text" 
              placeholder="이름 (직분) 예: 홍길동 (집사)" 
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={20}
              autoFocus
            />
            <button type="submit" disabled={!nickname.trim()}>
              입장하기
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container animate-in">
      <header className="header glass-panel" style={{borderRadius: 0, borderTop: 0, borderLeft: 0, borderRight: 0}}>
        <h1><Video className="text-accent" /> 실시간 예배 송출</h1>
        <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
          <span>안녕하세요, <strong>{nickname}</strong>님</span>
          <button 
            onClick={handleLeave} 
            style={{padding: '0.5rem 1rem', background: 'transparent', border: '1px solid var(--panel-border)', display: 'flex', alignItems: 'center', gap: '0.5rem'}}
          >
            <LogOut size={16} /> 나가기
          </button>
        </div>
      </header>

      <main className="main-content">
        <section className="video-section animate-in" style={{animationDelay: '0.1s'}}>
          <div className="video-container">
            <ReactPlayer 
              url={streamUrl}
              width="100%"
              height="100%"
              playing
              controls
            />
          </div>
          <div className="glass-panel" style={{padding: '1.5rem'}}>
            <h2 style={{marginBottom: '0.5rem'}}>주일 1부 예배</h2>
            <p style={{color: 'var(--text-secondary)'}}>
              실시간으로 송출되는 예배 영상입니다.
            </p>
          </div>
        </section>

        <aside className="sidebar glass-panel animate-in" style={{animationDelay: '0.2s'}}>
          <div className="sidebar-header">
            <h3>함께 예배드리는 성도</h3>
            <div className="viewer-count">
              <Users size={18} />
              <span>{viewers.length}명</span>
            </div>
          </div>
          
          <div className="viewer-list">
            {viewers.map((viewer) => (
              <div key={viewer.id} className="viewer-item">
                <div className="avatar">
                  {viewer.name.charAt(0)}
                </div>
                <div>
                  <div style={{fontWeight: 500}}>{viewer.name}</div>
                  <div style={{fontSize: '0.75rem', color: 'var(--text-secondary)'}}>
                    접속 중
                  </div>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </main>
    </div>
  );
}

export default App;
