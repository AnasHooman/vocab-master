import { useState, useEffect, useRef, useMemo } from 'react'
import {
  Bell, Search, ChevronRight,
  TrendingUp, Award, AlertCircle, Activity, Zap,
  Sun, Moon, Terminal, Crown, Users, BookOpen
} from 'lucide-react'
import './App.css'
import { auth, db } from './firebase'
import { T } from './i18n'
import { useArena, arenaWords } from './hooks/useArena.jsx'
import AuthPage from './components/AuthPage'
import Sidebar from './components/Sidebar'
import NavItem from './components/ui/NavItem'
import StatCard from './components/ui/StatCard'
import StreakItem from './components/ui/StreakItem'
import StudentRow from './components/ui/StudentRow'
import RecommendationItem from './components/ui/RecommendationItem'
import LevelCard from './components/ui/LevelCard'
import ArenaPlayer from './components/ui/ArenaPlayer'
import ClassCard from './components/ui/ClassCard'
import ReportCard from './components/ui/ReportCard'
import CelebrationOverlay from './components/ui/CelebrationOverlay'
import WordCard from './components/ui/WordCard'
import LeaderboardRow from './components/ui/LeaderboardRow'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider
} from 'firebase/auth'
import {
  doc,
  getDoc,
  setDoc,
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  increment,
  limit
} from 'firebase/firestore'


function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authMode, setAuthMode] = useState('login')
  const [activeTab, setActiveTab] = useState('overview')
  const [words, setWords] = useState([])
  const [leaderboard, setLeaderboard] = useState([])
  const [isAddingWord, setIsAddingWord] = useState(false)
  const [isWordSaving, setIsWordSaving] = useState(false)
  const [systemLogs, setSystemLogs] = useState([])
  const [errorLogs, setErrorLogs] = useState([])
  const [viewMode, setViewMode] = useState('teacher') // 'teacher' or 'student'
  const [showCelebration, setShowCelebration] = useState(false)
  const [theme, setTheme] = useState('light')
  const [lang, setLang] = useState('ko')        // 'ko' | 'en'
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false) // 모바일 메뉴 상태
  const t = (key, ...args) => {
    const val = T[lang]?.[key] ?? T['en']?.[key] ?? key
    return typeof val === 'function' ? val(...args) : val
  }
  const preAdminThemeRef = useRef('light')       // admin 진입 전 테마 저장

  // Admin 강제 다크모드 + 나갈 때 이전 테마 복원
  useEffect(() => {
    if (viewMode === 'admin') {
      preAdminThemeRef.current = theme           // 현재 테마 저장
      setTheme('dark')
    } else {
      setTheme(preAdminThemeRef.current)         // 이전 테마 복원
    }
  }, [viewMode])

  const dueWords = useMemo(() => {
    const now = new Date()
    return words.filter(w => {
      if (!w.nextReviewAt) return false
      const reviewDate = w.nextReviewAt.seconds
        ? new Date(w.nextReviewAt.seconds * 1000)
        : new Date(w.nextReviewAt)
      return !w.mastered && reviewDate <= now
    })
  }, [words])

  // 실제 학생 통계
  const masteredCount = useMemo(() => words.filter(w => w.mastered).length, [words])
  const masteryRate = useMemo(() =>
    words.length > 0 ? Math.round((masteredCount / words.length) * 100) : 0,
    [masteredCount, words.length]
  )
  const myRank = useMemo(() => {
    const idx = leaderboard.findIndex(u => u.id === user?.uid)
    return idx >= 0 ? `#${idx + 1}` : '-'
  }, [leaderboard, user?.uid])

  // Wordbook 검색/필터 state
  const [wordSearch, setWordSearch] = useState('')
  const [wordTypeFilter, setWordTypeFilter] = useState('All Categories')
  const [wordMasteryFilter, setWordMasteryFilter] = useState('All Mastery')

  const filteredWords = useMemo(() => {
    return words.filter(w => {
      const q = wordSearch.toLowerCase()
      const matchSearch = !q || w.en?.toLowerCase().includes(q) || w.kr?.includes(wordSearch)
      const matchType = wordTypeFilter === 'All Categories' || w.type === wordTypeFilter
      const matchMastery = wordMasteryFilter === 'All Mastery'
        || (wordMasteryFilter === 'Mastered' ? w.mastered : !w.mastered)
      return matchSearch && matchType && matchMastery
    })
  }, [words, wordSearch, wordTypeFilter, wordMasteryFilter])

  // Auth State & Data Listener
  useEffect(() => {
    let unsubscribeWords = () => { }
    let unsubscribeLeaderboard = () => { }
    let unsubscribeLogs = () => { }
    let unsubscribeErrors = () => { }

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsLoggedIn(true)
        setUser(user)

        // Listen to User Role & Data
        const userDocRef = doc(db, 'users', user.uid)
        getDoc(userDocRef).then((docSnap) => {
          if (docSnap.exists()) {
            const userData = docSnap.data()
            // Merge Firestore data (role, etc.) into user state
            setUser(prev => ({ ...prev, ...userData }))

            if (userData.status === 'resigned' || userData.status === 'expelled') {
              alert(`Account inactive: ${userData.terminationReason || 'Contact Admin'}`)
              signOut(auth)
              return
            }

            if (userData.role === 'admin') {
              setViewMode('admin')
              setActiveTab('admin-dashboard')
            } else if (userData.role === 'teacher') {
              setViewMode('teacher')
              setActiveTab('overview')
            } else {
              setViewMode('student')
              setActiveTab('my-progress')
            }
          }
        })

        // Listen to User Words
        const qWords = query(collection(db, 'users', user.uid, 'words'), orderBy('createdAt', 'desc'))
        unsubscribeWords = onSnapshot(qWords, (snapshot) => {
          const wordsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
          setWords(wordsData)
        })

        // Listen to Leaderboard
        const qLeader = query(collection(db, 'users'), orderBy('stats.score', 'desc'), limit(10))
        unsubscribeLeaderboard = onSnapshot(qLeader, (snapshot) => {
          const leaderData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
          setLeaderboard(leaderData)
        })

        // Listen to System Logs (Admin only) - Simplified for all for now, filter in UI
        const qLogs = query(collection(db, 'system_logs'), orderBy('timestamp', 'desc'), limit(20))
        unsubscribeLogs = onSnapshot(qLogs, (snapshot) => {
          const logsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
          setSystemLogs(logsData)
        })

        // Listen to Error Analysis (Teachers & Admins)
        const qErrors = query(collection(db, 'error_analysis'), orderBy('timestamp', 'desc'), limit(50))
        unsubscribeErrors = onSnapshot(qErrors, (snapshot) => {
          const errData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
          setErrorLogs(errData)
        })
      } else {
        setIsLoggedIn(false)
        setUser(null)
        setWords([])
        setLeaderboard([])
        unsubscribeWords()
        unsubscribeLeaderboard()
        unsubscribeLogs()
        unsubscribeErrors()
      }
      setLoading(false)
    })

    return () => {
      unsubscribeAuth()
      unsubscribeWords()
      unsubscribeLeaderboard()
      unsubscribeLogs()
      unsubscribeErrors()
    }
  }, [])

  const addWord = async (e) => {
    e.preventDefault()
    if (isWordSaving) return
    const en = e.target.en.value.trim()
    const kr = e.target.kr.value.trim()
    const type = e.target.type.value
    const sentence = e.target.sentence?.value.trim() || ""

    if (!en || !kr) return
    setIsWordSaving(true)
    try {
      await addDoc(collection(db, 'users', user.uid, 'words'), {
        en, kr, type, sentence,
        mastered: false,
        retentionLevel: 0,
        lastTestedAt: null,
        nextReviewAt: new Date(),
        createdAt: new Date()
      })
      setIsAddingWord(false)
      e.target.reset()
    } catch (error) {
      alert(error.message)
    } finally {
      setIsWordSaving(false)
    }
  }

  const toggleMastery = async (wordId, currentStatus) => {
    try {
      await updateDoc(doc(db, 'users', user.uid, 'words', wordId), {
        mastered: !currentStatus
      })
    } catch (error) {
      alert(error.message)
    }
  }

  const deleteWord = async (wordId) => {
    if (!confirm('Delete this word?')) return
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'words', wordId))
    } catch (error) {
      alert(error.message)
    }
  }

  const addSystemLog = async (action, details) => {
    try {
      await addDoc(collection(db, 'system_logs'), {
        adminId: user?.uid,
        adminName: user?.displayName,
        action,
        details,
        timestamp: new Date()
      })
    } catch (e) {
      console.error('Log error:', e)
    }
  }

  const updateUserRole = async (targetUserId, newRole, extra = {}) => {
    try {
      const userRef = doc(db, 'users', targetUserId)
      await updateDoc(userRef, { role: newRole, ...extra })
      addSystemLog('Update Member', `User ${targetUserId}: Role=${newRole}, ${JSON.stringify(extra)}`)
    } catch (error) {
      alert('Adjustment failed: ' + error.message)
    }
  }

  const createTeacherAccount = async (e) => {
    e.preventDefault()
    const email = e.target.email.value
    const name = e.target.name.value
    alert(`Teacher ${name} invited via ${email}. [Pro Note: Admin must authorize this email in Firebase Auth or use a Firebase Function for full automation]`)
    addSystemLog('Invite Teacher', `Invited ${email}`)
  }

  const terminateMember = async (targetUserId, targetName, currentRole) => {
    const reason = prompt(`Termination reason for ${targetName} (${currentRole === 'teacher' ? 'Instructor' : 'Student'}):`,
      currentRole === 'teacher' ? '퇴사' : '수강 중단')
    if (!reason) return

    if (confirm(`CRITICAL: Terminate ${targetName}'s membership permanently?`)) {
      try {
        const userRef = doc(db, 'users', targetUserId)
        const status = currentRole === 'teacher' ? 'resigned' : 'expelled'
        await updateDoc(userRef, {
          status: status,
          terminationReason: reason
        })
        addSystemLog('TERMINATE', `${targetName} (${currentRole}) terminated. Reason: ${reason}`)
        alert(`${targetName} has been terminated.`)
      } catch (error) {
        alert('Termination failed: ' + error.message)
      }
    }
  }

  const handleAuth = async (e) => {
    e.preventDefault()
    const email = e.target.email.value
    const password = e.target.password.value
    const fullName = e.target.fullName?.value

    try {
      if (authMode === 'signup') {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password)
        await updateProfile(userCredential.user, { displayName: fullName })
        // Initialize user data in Firestore
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          displayName: fullName,
          email: userCredential.user.email,
          createdAt: new Date(),
          role: 'student', // Default new signups to student
          stats: { score: 0, completedLevels: 0, streak: 0 }
        })
      } else {
        await signInWithEmailAndPassword(auth, email, password)
      }
    } catch (error) {
      alert(error.message)
    }
  }

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider()
      const result = await signInWithPopup(auth, provider)
      const { user } = result

      // 신규 Google 유저라면 Firestore 문서 생성
      const userDocRef = doc(db, 'users', user.uid)
      const docSnap = await getDoc(userDocRef)
      if (!docSnap.exists()) {
        await setDoc(userDocRef, {
          displayName: user.displayName || user.email.split('@')[0],
          email: user.email,
          photoURL: user.photoURL || null,
          createdAt: new Date(),
          role: 'student',
          stats: { score: 0, completedLevels: 0, streak: 0 }
        })
      }
      // onAuthStateChanged가 나머지 처리 (role 로드, 탭 설정 등)
    } catch (error) {
      if (error.code !== 'auth/popup-closed-by-user') {
        alert(error.message)
      }
    }
  }

  const handleLogout = () => signOut(auth)

  // ── Arena 로직은 useArena hook으로 분리 ────────────────────────────────────
  const {
    arenaTimeLeft, arenaRound, arenaTimerRef,
    arenaStats, setArenaStats,
    monsterGame, setMonsterGame,
    achievements,
    userAnswer, setUserAnswer,
    updateRetention, handleMonsterAnswer, startMonsterGame,
    resetArena, formatArenaTime, handleBattleSubmit,
  } = useArena({ user, errorLogs, activeTab, setShowCelebration })

  const toggleTheme = () => {
    if (viewMode === 'admin') return            // Admin은 항상 다크
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  if (loading) {
    return (
      <div className="auth-page" data-theme={theme}>
        <div className="glass-card p-8">
          <h2 className="gradient-text">VocabMaster</h2>
          <p className="text-muted mt-2">Loading your classroom...</p>
        </div>
      </div>
    )
  }

  if (!isLoggedIn) {
    return (
      <AuthPage
        authMode={authMode}
        setAuthMode={setAuthMode}
        handleAuth={handleAuth}
        handleGoogleLogin={handleGoogleLogin}
        toggleTheme={toggleTheme}
        theme={theme}
        lang={lang}
        setLang={setLang}
        t={t}
      />
    )
  }

  return (
    <div className="app-layout" data-theme={theme}>
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[90] lg:hidden"
          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 90 }}
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <Sidebar
        user={user}
        viewMode={viewMode}
        setViewMode={setViewMode}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        handleLogout={handleLogout}
        t={t}
      />

      {/* Main Content */}
      <main className="main-content fade-in">
        <header className="header" style={{ display: 'flex', alignItems: 'center', marginBottom: '2.5rem' }} className="header-container">
          <button
            className="mobile-menu-toggle"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ width: '20px', height: '2px', background: 'currentColor' }}></div>
              <div style={{ width: '20px', height: '2px', background: 'currentColor' }}></div>
              <div style={{ width: '20px', height: '2px', background: 'currentColor' }}></div>
            </div>
          </button>
          <div className="header-left">
            {viewMode === 'teacher' ? (
              <>
                <h1>{t('header.teacher')}</h1>
                <p className="text-muted">{t('header.teacher.sub')}</p>
              </>
            ) : viewMode === 'admin' ? (
              <>
                <h1 className="text-white">{t('header.admin')} <span style={{ color: 'var(--admin-accent)' }}>{t('header.admin.workspace')}</span></h1>
                <p className="text-muted">{t('header.admin.sub')}</p>
              </>
            ) : (
              <>
                <h1>Welcome, <span className="gradient-text">{user?.displayName || 'Student'}</span></h1>
                <p className="text-muted">{user?.stats?.streak > 0 ? `You're on a ${user.stats.streak}-day streak! Keep up the great work.` : 'Start learning to build your streak!'}</p>
              </>
            )}
          </div>
          <div className="header-right">
            <div className="search-bar">
              <Search size={18} />
              <input type="text" placeholder={t('header.search')} />
            </div>
            <button className="icon-btn" onClick={toggleTheme}>
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            {user?.role === 'admin' && (
              <select
                className="gold-btn"
                style={{ padding: '6px' }}
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
              >
                <option value="admin">ADMIN VIEW</option>
                <option value="teacher">TEACHER VIEW</option>
                <option value="student">STUDENT VIEW</option>
              </select>
            )}
            {/* 언어 전환 버튼 */}
            <button
              className="icon-btn"
              onClick={() => setLang(l => l === 'ko' ? 'en' : 'ko')}
              title={lang === 'ko' ? 'Switch to English' : '한국어로 전환'}
              style={{ fontWeight: 800, fontSize: '0.75rem', letterSpacing: '0.05em' }}
            >
              {lang === 'ko' ? 'EN' : '한'}
            </button>
            <button className="icon-btn">
              <Bell size={20} />
              <span className="notification-dot"></span>
            </button>
          </div>
        </header>

        {/* Admin Overview View */}
        {viewMode === 'admin' && activeTab === 'admin-dashboard' && (
          <section className="admin-view fade-in">
            <div className="admin-header-gold">
              <h2>System Analytics</h2>
            </div>

            <div className="admin-stats-grid">
              <div className="admin-card">
                <div className="admin-card-label">Registered Users</div>
                <div className="admin-card-value">{leaderboard.length}</div>
                <div className="stat-trend" style={{ color: 'var(--admin-accent)' }}>Showing top {leaderboard.length}</div>
              </div>
              <div className="admin-card">
                <div className="admin-card-label">Daily Active Learners</div>
                <div className="admin-card-value">158</div>
                <div className="stat-trend" style={{ color: 'var(--admin-accent)' }}>Peak hour now</div>
              </div>
              <div className="admin-card">
                <div className="admin-card-label">Server Status</div>
                <div className="admin-card-value">99.9%</div>
                <div className="stat-trend" style={{ color: '#2ed573' }}>Optimal Performance</div>
              </div>
            </div>

            <div className="admin-card">
              <h3 style={{ marginBottom: '1.5rem', color: 'var(--admin-accent)' }}>Global Content Status</h3>
              <div className="rec-list">
                <div className="rec-item glass-card" style={{ background: 'rgba(255,255,255,0.02)' }}>
                  <div className="rec-info">
                    <div className="rec-title">Official Wordbook (Level 1)</div>
                    <div className="rec-count">Active | 240 Words</div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Admin Member Insights (Master Control) */}
        {viewMode === 'admin' && activeTab === 'master-control' && (
          <section className="admin-view fade-in">
            <div className="admin-header-gold">
              <h2>Academy Member Insights</h2>
            </div>

            <div className="admin-card" style={{ marginBottom: '2rem' }}>
              <h3 style={{ marginBottom: '1rem', color: 'var(--admin-accent)' }}>Add New Instructor</h3>
              <form onSubmit={createTeacherAccount} className="flex gap-4">
                <input name="name" placeholder="Full Name" className="flex-1" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid #333', padding: '10px', borderRadius: '8px' }} required />
                <input name="email" type="email" placeholder="Email Address" className="flex-1" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid #333', padding: '10px', borderRadius: '8px' }} required />
                <button type="submit" className="gold-btn">Generate Account</button>
              </form>
            </div>

            <div className="admin-table-container">
              <div className="section-header">
                <h3 className="text-white">Student Enrollment Directory</h3>
              </div>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Identity</th>
                    <th>Grade</th>
                    <th>Skill Level</th>
                    <th>Role</th>
                    <th>Management</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map(u => (
                    <tr key={u.id}>
                      <td>
                        <div className="flex-col">
                          <span style={{ fontWeight: 700 }}>{u.displayName}</span>
                          <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>{u.email}</span>
                        </div>
                      </td>
                      <td>
                        {u.role === 'admin' ? (
                          <div className="role-badge-premium mini" style={{ padding: '4px 8px', width: 'fit-content' }}>
                            <ShieldCheck size={12} />
                            <span style={{ fontSize: '0.7rem' }}>SYSTEM MASTER</span>
                          </div>
                        ) : (
                          <select
                            className="admin-select-field"
                            value={u.grade || '중1'}
                            onChange={(e) => updateUserRole(u.id, u.role || 'student', { grade: e.target.value })}
                          >
                            {['중1', '중2', '중3', '고1', '고2', '고3'].map(g => <option key={g} value={g}>{g}</option>)}
                          </select>
                        )}
                      </td>
                      <td>
                        {u.role === 'admin' ? (
                          <div className="role-badge-premium mini" style={{ padding: '4px 8px', width: 'fit-content', opacity: 0.8 }}>
                            <Crown size={12} />
                            <span style={{ fontSize: '0.7rem' }}>DIRECTOR</span>
                          </div>
                        ) : (
                          <select
                            className="admin-select-field"
                            value={u.skillLevel || '중'}
                            onChange={(e) => updateUserRole(u.id, u.role || 'student', { skillLevel: e.target.value })}
                          >
                            {['상', '중', '하'].map(l => <option key={l} value={l}>{l}</option>)}
                          </select>
                        )}
                      </td>
                      <td><span className={`role-tag ${u.role || 'student'}`}>{u.role || 'student'}</span></td>
                      <td>
                        <div className="flex gap-2">
                          <select
                            className="gold-btn"
                            style={{ padding: '6px', fontSize: '0.75rem', background: 'var(--admin-card)', color: 'var(--admin-accent)', border: '1px solid var(--admin-accent)' }}
                            value={u.role || 'student'}
                            onChange={(e) => updateUserRole(u.id, e.target.value)}
                          >
                            <option value="student">STUDENT</option>
                            <option value="teacher">INSTRUCTOR</option>
                            <option value="admin">ADMIN</option>
                          </select>
                          <button
                            className="gold-btn"
                            style={{ padding: '6px', background: 'transparent', color: '#ff4757', borderColor: '#ff4757', fontSize: '0.75rem' }}
                            onClick={() => terminateMember(u.id, u.displayName, u.role || 'student')}
                          >
                            EXPEL
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Admin Audit Logs View */}
        {viewMode === 'admin' && activeTab === 'audit-logs' && (
          <section className="admin-view fade-in">
            <div className="view-header">
              <h2 className="gradient-text">System Intelligence Reports</h2>
              <p className="text-muted">Real-time surveillance provided by Ian.</p>
            </div>
            <div className="glass-card p-6 mt-6">
              <div className="audit-log">
                {systemLogs.length > 0 ? (
                  <div className="flex flex-col gap-4">
                    {systemLogs.map(log => (
                      <div className="audit-item flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/10 hover:border-primary/30 transition-all" key={log.id}>
                        <div className="flex flex-col">
                          <span className="font-bold text-lg">{log.action}</span>
                          <span className="text-sm text-muted">{log.details} by <span className="text-primary font-medium">{log.adminName}</span></span>
                        </div>
                        <span className="audit-time text-xs font-mono text-muted">{log.timestamp?.seconds ? new Date(log.timestamp.seconds * 1000).toLocaleTimeString() : 'Just now'}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-muted">No tactical data found in the current cycle.</p>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Master Class Management */}
        {viewMode === 'admin' && activeTab === 'master-classes' && (
          <section className="admin-view fade-in">
            <div className="view-header">
              <h2 className="gradient-text" style={{ fontSize: '2.5rem', fontWeight: 800 }}>Master Class Clusters</h2>
              <p className="text-muted" style={{ fontSize: '1.1rem' }}>Luna's high-performance education units. <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Command Interface</span></p>
            </div>

            <div className="fleet-control-panel glass-card p-10 mt-8 mb-10 rounded-[2.5rem]">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--primary)' }}>
                  <Zap size={24} fill="var(--primary)" />
                  Initialize New Fleet
                </h3>
                <span className="text-xs font-mono opacity-40">SYSTEM_AUTH_REQUIRED</span>
              </div>
              <form className="flex flex-col lg:flex-row gap-6">
                <div className="flex-1 group">
                  <input
                    placeholder="Cluster Name (e.g., Elite SAT Track)"
                    className="fleet-input w-full outline-none transition-all group-hover:border-primary/40"
                  />
                </div>
                <div className="flex-1">
                  <select className="fleet-input w-full outline-none transition-all cursor-pointer">
                    <option value="">Select Overseer</option>
                    <option value="system">Ian (System Operator)</option>
                    <option value="admin">Luna (Principal Admin)</option>
                  </select>
                </div>
                <button type="button" className="primary-btn" style={{ padding: '0 50px', borderRadius: '14px', height: '52px', fontWeight: 800, letterSpacing: '1px' }}>
                  AUTHORIZE FLEET
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
              {/* Ian Class */}
              <div className="fleet-card glass-card p-8 rounded-[2rem] relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full -mr-20 -mt-20 blur-[80px] group-hover:bg-primary/20 transition-all duration-700"></div>
                <div className="flex justify-between items-start mb-10 relative z-10">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <div className="status-indicator pulse"></div>
                      <h4 className="text-3xl font-extrabold tracking-tight text-white">MS Alpha-1</h4>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono text-muted tracking-widest uppercase py-1 px-3 bg-white/5 rounded-full w-fit">
                      <Activity size={12} className="text-primary" />
                      Sector Control: Active
                    </div>
                  </div>
                  <div className="instructor-badge">
                    <Terminal size={14} className="mr-2" />
                    IAN_OPS
                  </div>
                </div>

                <div className="flex items-center justify-between mt-16 relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                      <span className="text-5xl font-black text-white italic">24</span>
                      <span className="text-[10px] text-muted font-bold uppercase tracking-[0.2em] mt-1">Cores Synchronized</span>
                    </div>
                    <div className="h-10 w-px bg-white/10 mx-2"></div>
                    <div className="flex flex-col">
                      <span className="text-xl font-bold text-primary">A-Grade</span>
                      <span className="text-[10px] text-muted font-bold uppercase tracking-[0.2em] mt-1">Status</span>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <button className="text-xs font-black px-6 py-3 rounded-xl bg-white/5 border border-white/10 hover:border-primary/50 hover:bg-primary/5 transition-all text-white/80 uppercase tracking-widest">Adjust</button>
                    <button className="text-xs font-black px-6 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all uppercase tracking-widest">Abort</button>
                  </div>
                </div>
              </div>

              {/* Luna Class */}
              <div className="fleet-card glass-card p-8 rounded-[2rem] border-l-[6px] border-l-primary relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-48 h-48 bg-primary/20 rounded-full -mr-20 -mt-20 blur-[80px] group-hover:bg-primary/30 transition-all duration-700"></div>
                <div className="flex justify-between items-start mb-10 relative z-10">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <div className="status-indicator pulse" style={{ background: 'var(--neon-cyan)', boxShadow: '0 0 10px var(--neon-cyan)' }}></div>
                      <h4 className="text-3xl font-extrabold tracking-tight text-white">HS Elite V</h4>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono text-muted tracking-widest uppercase py-1 px-3 bg-white/5 rounded-full w-fit border border-primary/20">
                      <ShieldCheck size={12} className="text-primary" />
                      Command Center: Priority
                    </div>
                  </div>
                  <div className="instructor-badge" style={{ background: 'linear-gradient(135deg, var(--primary), #5e17eb)', color: 'white' }}>
                    <Crown size={14} className="mr-2" />
                    LUNA_SUPREME
                  </div>
                </div>

                <div className="flex items-center justify-between mt-16 relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                      <span className="text-5xl font-black text-white italic">18</span>
                      <span className="text-[10px] text-muted font-bold uppercase tracking-[0.2em] mt-1">Units Deployed</span>
                    </div>
                    <div className="h-10 w-px bg-white/10 mx-2"></div>
                    <div className="flex flex-col">
                      <span className="text-xl font-bold" style={{ color: 'var(--neon-cyan)' }}>Elite</span>
                      <span className="text-[10px] text-muted font-bold uppercase tracking-[0.2em] mt-1">Classification</span>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <button className="text-xs font-black px-6 py-3 rounded-xl bg-white/5 border border-white/10 hover:border-primary/50 hover:bg-primary/10 transition-all text-white/80 uppercase tracking-widest">Analyze</button>
                    <button className="text-xs font-black px-6 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 font-bold hover:bg-red-500/20 transition-all uppercase tracking-widest">Seal</button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Level Selection Settings */}
        {
          viewMode === 'admin' && activeTab === 'level-settings' && (
            <section className="admin-view fade-in">
              <div className="admin-header-gold">
                <h2>Wordbook Level Architecture</h2>
              </div>
              <div className="dashboard-grid">
                {['상', '중', '하'].map(lvl => (
                  <div key={lvl} className="admin-card">
                    <h3 style={{ color: 'var(--admin-accent)' }}>Level: {lvl}</h3>
                    <div className="mt-4">
                      <label className="text-xs text-muted">Mandatory Word Count</label>
                      <input type="number" defaultValue={lvl === '상' ? 300 : lvl === '중' ? 200 : 100} style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid #333', padding: '8px', borderRadius: '4px', color: 'white', marginTop: '4px' }} />
                    </div>
                    <div className="mt-4">
                      <label className="text-xs text-muted">Pass Criteria (%)</label>
                      <input type="number" defaultValue={90} style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid #333', padding: '8px', borderRadius: '4px', color: 'white', marginTop: '4px' }} />
                    </div>
                    <button className="gold-btn wide mt-6">UPDATE ARCHITECTURE</button>
                  </div>
                ))}
              </div>
            </section>
          )
        }

        {/* Teacher View Tabs */}
        {
          viewMode === 'teacher' && activeTab === 'overview' && (
            <section className="dashboard-content">
              <section className="stats-grid">
                <StatCard label="Avg. Score" value={`${Math.round(leaderboard.reduce((acc, curr) => acc + (curr.stats?.score || 0), 0) / (leaderboard.length || 1)).toLocaleString()}`} trend="+2.4%" icon={<TrendingUp size={20} />} color="purple" />
                <StatCard label="Success Rate" value="91%" trend="+1.2%" icon={<Award size={20} />} color="blue" />
                <StatCard label="Registered Students" value={leaderboard.length.toString()} trend="New" icon={<Users size={20} />} color="orange" />
                <StatCard label="Low Progress" value={leaderboard.filter(u => (u.stats?.score || 0) < 500).length.toString()} trend="Alert" icon={<AlertCircle size={20} />} color="red" />
              </section>

              <div className="dashboard-grid">
                {/* Performance Section */}
                <div className="performance-section glass-card">
                  <div className="section-header">
                    <h3>Class Performance Over Time</h3>
                    <select className="period-select">
                      <option>Last 7 Days</option>
                      <option>Last 30 Days</option>
                    </select>
                  </div>
                  <div className="chart-placeholder">
                    <svg viewBox="0 0 800 200" className="performance-chart">
                      <path d="M0,150 Q200,50 400,100 T800,80" fill="none" stroke="var(--primary)" strokeWidth="4" />
                      <circle cx="400" cy="100" r="6" fill="var(--primary)" />
                    </svg>
                    <div className="chart-labels">
                      <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                    </div>
                  </div>
                </div>

                {/* Top Streaks */}
                <div className="streaks-section glass-card">
                  <div className="section-header">
                    <h3>Top Performance</h3>
                    <ChevronRight size={20} className="text-muted" />
                  </div>
                  <div className="streak-list">
                    {leaderboard.slice(0, 4).map(st => (
                      <StreakItem key={st.id} name={st.displayName || 'Unknown'} streak={`${(st.stats?.score || 0).toLocaleString()} pts`} avatar={(st.displayName || '?')[0]} />
                    ))}
                  </div>
                </div>

                {/* Student Status Table */}
                <div className="status-section glass-card full-width">
                  <div className="section-header">
                    <h3>Student Status</h3>
                    <span className="text-muted">Showing {leaderboard.length} registered students</span>
                  </div>
                  <table className="student-table">
                    <thead>
                      <tr>
                        <th>Student Name</th>
                        <th>Last Activity</th>
                        <th>Progress</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaderboard.map(st => (
                        <StudentRow
                          key={st.id}
                          name={st.displayName}
                          activity="Online Now"
                          progress={Math.min(100, Math.floor((st.stats?.score || 0) / 50))}
                          status={(st.stats?.score || 0) > 1000 ? "Advanced" : "Active"}
                          onReward={() => {
                            updateDoc(doc(db, 'users', st.id), { 'stats.score': increment(500) });
                            alert(`Rewarded 500 bonus points to ${st.displayName}!`);
                          }}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )
        }

        {
          viewMode === 'teacher' && activeTab === 'students' && (
            <section className="students-view fade-in">
              <div className="view-header">
                <h2>Student Management</h2>
                <button className="primary-btn">+ Add New Student</button>
              </div>
              <div className="filter-bar glass-card">
                <input type="text" placeholder="Search by name, ID or class..." className="search-input-full" />
                <select><option>All Classes</option><option>Class 1-A</option><option>Class 2-B</option></select>
                <select><option>All Status</option><option>Active</option><option>At Risk</option></select>
              </div>
              <div className="glass-card full-width p-0 overflow-hidden">
                <table className="student-table">
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Class</th>
                      <th>Growth</th>
                      <th>Last Test</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map(st => (
                      <tr className="student-row" key={st.id}>
                        <td>
                          <div className="student-info">
                            <div className="mini-avatar">{(st.displayName || '?')[0]}</div>
                            <span>{st.displayName || 'Unknown'}</span>
                          </div>
                        </td>
                        <td>{st.grade || 'N/A'}</td>
                        <td>{st.skillLevel || 'N/A'}</td>
                        <td>
                          <div className="flex-col" style={{ width: '100px' }}>
                            <div className="hp-bar-outer mini" style={{ height: '4px', background: 'rgba(255,255,255,0.1)' }}>
                              <div
                                className="hp-bar-inner"
                                style={{
                                  width: `${Math.min(100, (st.stats?.score || 0) / 10)}%`,
                                  height: '100%',
                                  background: 'linear-gradient(90deg, #4834d4, #686de0)'
                                }}
                              ></div>
                            </div>
                            <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>Growth Index: {st.stats?.score || 0}</span>
                          </div>
                        </td>
                        <td className="text-success">{Math.min(100, Math.floor((st.stats?.score || 0) / 50))}%</td>
                        <td><button className="view-btn">Analyze</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )
        }

        {
          viewMode === 'teacher' && activeTab === 'classes' && (
            <section className="classes-view fade-in">
              <div className="view-header">
                <h2>My Classes</h2>
              </div>
              <div className="level-grid">
                <ClassCard title="Beginner Vocab A" students={24} avgScore="88%" trend="up" />
                <ClassCard title="Business English 1" students={18} avgScore="72%" trend="down" />
                <ClassCard title="TOEFL Preparation" students={32} avgScore="91%" trend="up" />
                <ClassCard title="Middle School Level 3" students={15} avgScore="65%" trend="stable" />
              </div>
            </section>
          )
        }

        {
          viewMode === 'teacher' && activeTab === 'reports' && (
            <section className="reports-view fade-in">
              <div className="view-header">
                <h2>Performance Reports</h2>
              </div>
              <div className="stats-grid">
                <ReportCard title="Engagement" value="High" icon={<Activity size={20} />} trend="Stable" color="blue" />
                <ReportCard title="Retention" value="82%" icon={<TrendingUp size={20} />} trend="+5%" color="purple" />
                <ReportCard title="Quiz Avg" value="76" icon={<Award size={20} />} trend="-2" color="orange" />
              </div>
              <div className="glass-card full-width">
                <h3>Weekly Learning Distribution</h3>
                <div className="bar-chart-sim">
                  <div className="bar-group"><div className="bar" style={{ height: '60%' }}></div><span>Mon</span></div>
                  <div className="bar-group"><div className="bar" style={{ height: '85%' }}></div><span>Tue</span></div>
                  <div className="bar-group"><div className="bar" style={{ height: '40%' }}></div><span>Wed</span></div>
                  <div className="bar-group"><div className="bar" style={{ height: '95%' }}></div><span>Thu</span></div>
                  <div className="bar-group"><div className="bar" style={{ height: '70%' }}></div><span>Fri</span></div>
                </div>
              </div>
            </section>
          )
        } {
          viewMode === 'teacher' && activeTab === 'diagnostic-center' && (
            <section className="diagnostic-view fade-in">
              <div className="view-header">
                <h2>IA Diagnostic Center</h2>
                <p className="text-muted">Analyzing student metadata for deep learning insights.</p>
              </div>

              <div className="stats-grid">
                <StatCard label="Avg Retention" value="Lvl 2.4" icon={<Activity size={20} />} color="purple" />
                <StatCard label="Critical Errors" value={errorLogs.length.toString()} icon={<AlertCircle size={20} />} color="red" />
                <StatCard label="Review Adherence" value="88%" icon={<Award size={20} />} color="blue" />
              </div>

              <div className="dashboard-grid mt-4">
                <div className="glass-card">
                  <h3>Retention Distribution (Class)</h3>
                  <div className="retention-heatmap mt-4">
                    {[5, 4, 3, 2, 1, 0].map(lvl => {
                      const count = words.filter(w => (w.retentionLevel || 0) === lvl).length
                      const pct = words.length > 0 ? Math.round((count / words.length) * 100) : 0
                      return (
                        <div key={lvl} className="heatmap-row">
                          <span className="lvl-label">Lvl {lvl}</span>
                          <div className="heatmap-bar-bg">
                            <div
                              className={`heatmap-bar fill-${lvl}`}
                              style={{ width: `${pct}%` }}
                            ></div>
                          </div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', minWidth: '30px' }}>{count}</span>
                        </div>
                      )
                    })}
                  </div>
                  <p className="text-muted text-xs mt-4">* Level 5 indicates long-term mastery (Spaced Repetition Peak).</p>
                </div>

                <div className="glass-card">
                  <h3>Weakness Cluster Analysis</h3>
                  <div className="cluster-list mt-2">
                    <div className="cluster-item glass-card mb-2 p-3">
                      <div className="cluster-info">
                        <strong>학술적 핵심 동사 (Academic Verbs)</strong>
                        <p className="text-muted text-xs">'Monster Slayer' 게임에서 오답률 높음</p>
                      </div>
                      <span className="status-pill high-risk" style={{ background: '#ff4757', color: 'white' }}>84% 오답률</span>
                    </div>
                    <div className="cluster-item glass-card mb-2 p-3">
                      <div className="cluster-info">
                        <strong>추상적 명사 군 (Abstract Nouns)</strong>
                        <p className="text-muted text-xs">장기 기억 전이 속도 저하 (L1-L2)</p>
                      </div>
                      <span className="status-pill active" style={{ background: '#686de0', color: 'white' }}>42% 미흡</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )
        }


        {/* Student View Tabs */}
        {
          viewMode === 'student' && activeTab === 'my-progress' && (
            <section className="student-dashboard fade-in">
              <div className="stats-grid">
                <StatCard label={t('stat.score')} value={(user?.stats?.score || 0).toLocaleString()} icon={<TrendingUp size={20} />} color="purple" />
                <StatCard label={t('stat.mastered')} value={masteredCount.toString()} icon={<Award size={20} />} color="blue" />
                <StatCard label={t('stat.rank')} value={myRank} icon={<TrendingUp size={20} />} color="orange" />
                <StatCard label={t('stat.mastery')} value={`${masteryRate}%`} icon={<TrendingUp size={20} />} color="red" />
              </div>

              <div className="dashboard-grid">
                <div className="learning-recommendation glass-card">
                  <div className="section-header">
                    <h3>{t('game.challenge')}</h3>
                  </div>
                  <div className="monster-slayer-banner glass-card" onClick={startMonsterGame}>
                    <div className="banner-content">
                      <h4 className="gradient-text">{t('game.challenge')}</h4>
                      <p className="text-muted">{t('game.due', dueWords.length)}</p>
                      <button className="primary-btn mini" disabled={dueWords.length === 0}>
                        {dueWords.length > 0 ? t('game.start') : t('game.caught.up')}
                      </button>
                    </div>
                    <div className="monster-icon">🐉</div>
                  </div>

                  <h3 className="mt-4">{t('game.smart.rec')}</h3>
                  <div className="rec-list mt-2">
                    <RecommendationItem
                      title={t('game.missed')}
                      count={`${errorLogs.filter(e => e.studentId === user?.uid).length} Needs Attention`}
                      color="red"
                    />
                    <RecommendationItem
                      title={t('game.retention')}
                      count={`${words.filter(w => (w.retentionLevel || 0) < 3).length} at Risk`}
                      color="purple"
                    />
                  </div>
                </div>

                <div className="achievements-section glass-card">
                  <h3>Achievements</h3>
                  <div className="badge-grid">
                    {achievements.map(ach => (
                      <div
                        key={ach.id}
                        className={`badge-icon glass-card ${ach.unlocked ? 'active' : ''}`}
                        title={`${ach.title}: ${ach.desc}`}
                      >
                        {ach.icon}
                        <span className="badge-label-mini">{ach.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )
        }

        {
          viewMode === 'student' && activeTab === 'review-game' && (
            <section className="monster-slayer-view fade-in">
              <div className="battle-arena glass-card">
                {monsterGame.status === 'won' ? (
                  <div className="game-result won">
                    <h2 className="gradient-text">MONSTER DEFEATED!</h2>
                    <p>You gained 500 XP and mastered the review list.</p>
                    <button className="primary-btn mt-4" onClick={() => { setActiveTab('my-progress'); setMonsterGame(p => ({ ...p, status: 'idle' })); }}>Return to Dashboard</button>
                  </div>
                ) : monsterGame.status === 'lost' ? (
                  <div className="game-result lost">
                    <h2 className="text-danger">DEFEATED...</h2>
                    <p>The monster was too strong this time. Try again!</p>
                    <button className="primary-btn mt-4" onClick={startMonsterGame}>Retry Challenge</button>
                  </div>
                ) : (
                  <>
                    <div className="monster-area">
                      <div className="monster-vitals">
                        <p className="monster-name">Word Devourer (Level 5)</p>
                        <div className="hp-bar-outer mini"><div className="hp-bar-inner red" style={{ width: `${monsterGame.monsterHp}%` }}></div></div>
                        <p className="hp-value">Monster HP: {monsterGame.monsterHp}%</p>
                      </div>
                      <div className="monster-sprite">👾</div>
                      <div className="player-vitals mt-4">
                        <p className="stat-label">Your HP</p>
                        <div className="hp-bar-outer mini"><div className="hp-bar-inner" style={{ width: `${monsterGame.playerHp}%` }}></div></div>
                      </div>
                    </div>
                    <div className="review-quest">
                      <p className="quest-text">{monsterGame.questions[monsterGame.currentIndex].q}</p>
                      <div className="options-grid">
                        {monsterGame.questions[monsterGame.currentIndex].options.map((opt, i) => (
                          <button key={i} className="option-btn" onClick={() => handleMonsterAnswer(i)}>{opt}</button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
              {monsterGame.status === 'playing' && (
                <button className="view-btn mt-4" onClick={() => setActiveTab('my-progress')}>Quit Review</button>
              )}
            </section>
          )
        }

        {
          viewMode === 'student' && activeTab === 'levels' && (
            <section className="level-selection fade-in">
              <div className="view-header">
                <h2>Official Wordbooks: {user?.grade || '중1'}</h2>
                <p className="text-muted">Targeted vocabulary for your current grade and level.</p>
              </div>
              <div className="level-grid mt-4">
                <LevelCard
                  level="상"
                  title={`${user?.grade || '중1'} 심화`}
                  words="300"
                  status={user?.skillLevel === '상' ? 'Recommended' : 'Locked'}
                  progress={user?.skillLevel === '상' ? 45 : 0}
                  onReview={() => alert('Starting Advanced Drill')}
                />
                <LevelCard
                  level="중"
                  title={`${user?.grade || '중1'} 기본`}
                  words="200"
                  status={user?.skillLevel === '중' ? 'Recommended' : 'Unlocked'}
                  progress={user?.skillLevel === '중' ? 80 : 100}
                  onReview={() => alert('Starting Standard Drill')}
                />
                <LevelCard
                  level="하"
                  title={`${user?.grade || '중1'} 기초`}
                  words="100"
                  status="Mastered"
                  progress={100}
                  onReview={() => alert('Starting Foundation Drill')}
                />
              </div>
            </section>
          )
        }

        {
          viewMode === 'student' && activeTab === 'error-note' && (
            <section className="error-note-view fade-in">
              <div className="view-header">
                <h2>Incorrect Answer Note (오답 노트)</h2>
                <button
                  className="gold-btn flex-center gap-2"
                  onClick={startMonsterGame}
                  disabled={errorLogs.filter(e => e.studentId === user?.uid).length === 0}
                >
                  <Zap size={18} />
                  Smart Review Re-test
                </button>
              </div>

              <div className="admin-card mt-4">
                <div className="audit-log">
                  {errorLogs.filter(e => e.studentId === user?.uid).length > 0 ? (
                    errorLogs.filter(e => e.studentId === user?.uid).map(err => (
                      <div className="audit-item" key={err.id}>
                        <div className="flex-col">
                          <span style={{ fontWeight: 600 }}>{err.wordTopic}</span>
                          <span style={{ fontSize: '0.85rem', opacity: 0.8 }}>Failed at: {err.timestamp?.seconds ? new Date(err.timestamp.seconds * 1000).toLocaleString() : 'Recent'}</span>
                        </div>
                        <div className="flex gap-2">
                          <button className="primary-btn mini" style={{ padding: '4px 8px' }} onClick={() => alert('Look up definition')}>Detail</button>
                          <span className="badge-label-mini" style={{ color: '#ff4757', borderColor: '#ff4757' }}>Missed</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center py-8 text-muted">Congratulations! You have no incorrect answers to review.</p>
                  )}
                </div>
              </div>
            </section>
          )
        }

        {
          viewMode === 'student' && activeTab === 'arena' && (
            <section className="arena-view fade-in">
              {arenaStats.playerHp <= 0 || arenaStats.enemyHp <= 0 ? (
                <div className="battle-arena glass-card">
                  <div className="game-result">
                    <h2 className={arenaStats.playerHp > 0 ? "gradient-text" : "text-danger"}>
                      {arenaStats.playerHp > 0 ? "VICTORY!" : "DEFEAT..."}
                    </h2>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      {arenaTimeLeft === 0 ? '⏰ Time\'s up — decided by score' : arenaStats.playerHp > 0 ? 'You defeated Liam!' : 'Liam outplayed you this time.'}
                    </p>
                    <div className="reward-summary">
                      <div className="reward-item"><span>Your Score</span><strong>{arenaStats.playerScore.toLocaleString()}</strong></div>
                      <div className="reward-item"><span>Liam's Score</span><strong>{arenaStats.enemyScore.toLocaleString()}</strong></div>
                      <div className="reward-item"><span>XP</span><strong>+{arenaStats.playerHp > 0 ? 350 : 50}</strong></div>
                    </div>
                    <button className="primary-btn wide mt-4" onClick={resetArena}>NEW BATTLE</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="arena-header glass-card">
                    <div className="battle-timer">
                      <span className="timer-label">TIME LEFT</span>
                      <span
                        className={`timer-value ${arenaTimeLeft <= 10 ? 'critical' : arenaTimeLeft <= 30 ? 'warning' : ''}`}
                      >
                        {formatArenaTime(arenaTimeLeft)}
                      </span>
                    </div>
                    <div className="battle-status">
                      <span className="vs-badge">VS</span>
                      <p>Real-time 1:1 Word Battle</p>
                    </div>
                    <div className="battle-round">
                      <span className="round-label">ROUND</span>
                      <span className="round-value">{String(arenaRound).padStart(2, '0')} / {ARENA_MAX_ROUNDS}</span>
                    </div>
                  </div>

                  <div className="arena-battlefield">
                    <ArenaPlayer
                      name="Sophia Martinez (You)"
                      score={arenaStats.playerScore}
                      hp={arenaStats.playerHp}
                      avatar="SM"
                      isLeft={true}
                      isCurrent={true}
                    />

                    <div className="quest-area glass-card glow">
                      <form className="word-quest" onSubmit={handleBattleSubmit}>
                        <span className="quest-label">Translate to English</span>
                        <h2 className="quest-word">{arenaStats.currentWord.kr}</h2>
                        <div className="answer-input-wrapper">
                          <input
                            type="text"
                            placeholder="Type your answer..."
                            className="answer-input"
                            autoFocus
                            value={userAnswer}
                            onChange={(e) => setUserAnswer(e.target.value)}
                          />
                          <button type="submit" className="primary-btn mini bg-primary">SUBMIT</button>
                        </div>
                      </form>
                    </div>

                    <ArenaPlayer
                      name="Liam Wilson"
                      score={arenaStats.enemyScore}
                      hp={arenaStats.enemyHp}
                      avatar="LW"
                      isLeft={false}
                    />
                  </div>

                  <div className="battle-log glass-card">
                    <div className="log-header">BATTLE LOG</div>
                    <div className="log-entries">
                      {arenaStats.log.map((entry, i) => (
                        <p key={i} className={`log-entry ${entry.type}`}>
                          {entry.text}
                        </p>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </section>
          )
        }
        {
          viewMode === 'student' && activeTab === 'leaderboard' && (
            <section className="leaderboard-view fade-in">
              <div className="view-header">
                <h2>Global Leaderboard</h2>
                <p className="text-muted">Real-time rankings based on student performance.</p>
              </div>

              {/* Podium */}
              <div className="podium-container">
                {leaderboard[1] && (
                  <div className="podium-item second">
                    <div className="podium-avatar">{(leaderboard[1].displayName || '?')[0]}</div>
                    <div className="podium-rank">2</div>
                    <p className="podium-name">{leaderboard[1].displayName || 'Unknown'}</p>
                    <p className="podium-score">{(leaderboard[1].stats?.score || 0).toLocaleString()}</p>
                  </div>
                )}
                {leaderboard[0] && (
                  <div className="podium-item first">
                    <div className="podium-avatar">{(leaderboard[0].displayName || '?')[0]}</div>
                    <div className="crown-mini">👑</div>
                    <div className="podium-rank">1</div>
                    <p className="podium-name">{leaderboard[0].displayName || 'Unknown'}</p>
                    <p className="podium-score">{(leaderboard[0].stats?.score || 0).toLocaleString()}</p>
                  </div>
                )}
                {leaderboard[2] && (
                  <div className="podium-item third">
                    <div className="podium-avatar">{(leaderboard[2].displayName || '?')[0]}</div>
                    <div className="podium-rank">3</div>
                    <p className="podium-name">{leaderboard[2].displayName || 'Unknown'}</p>
                    <p className="podium-score">{(leaderboard[2].stats?.score || 0).toLocaleString()}</p>
                  </div>
                )}
              </div>

              {/* Ranking List */}
              <div className="glass-card mt-4 overflow-hidden">
                <table className="student-table">
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Student</th>
                      <th>Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.slice(3).map((player, idx) => (
                      <LeaderboardRow
                        key={player.id}
                        rank={idx + 4}
                        name={player.displayName || 'Unknown'}
                        score={(player.stats?.score || 0).toLocaleString()}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )
        }

        {
          viewMode === 'student' && activeTab === 'wordbook' && (
            <section className="wordbook-view fade-in">
              <div className="view-header">
                <h2>My Wordbook <span style={{ fontSize: '1rem', fontWeight: 400, color: 'var(--text-muted)' }}>({filteredWords.length}/{words.length})</span></h2>
                <div className="header-actions">
                  <button className="primary-btn" onClick={() => setIsAddingWord(true)}>+ Add New Word</button>
                </div>
              </div>

              {isAddingWord && (
                <div className="glass-card p-6 mb-8 fade-in">
                  <form className="auth-form" onSubmit={addWord}>
                    <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                      <div className="input-group">
                        <input type="text" name="en" placeholder="English Word" required />
                      </div>
                      <div className="input-group">
                        <input type="text" name="kr" placeholder="Korean Meaning" required />
                      </div>
                      <select name="type" className="custom-select">
                        <option>Noun</option>
                        <option>Verb</option>
                        <option>Adjective</option>
                        <option>Adverb</option>
                      </select>
                    </div>
                    <div className="input-group full">
                      <input type="text" name="sentence" placeholder="Example Sentence (Optional)" className="glass-input" />
                    </div>
                    <div className="flex-center gap-2 mt-4">
                      <button type="submit" className="primary-btn mini" disabled={isWordSaving}>
                        {isWordSaving ? 'SAVING...' : 'SAVE WORD'}
                      </button>
                      <button type="button" className="view-btn mini" onClick={() => setIsAddingWord(false)}>CANCEL</button>
                    </div>
                  </form>
                </div>
              )}

              <div className="filter-bar glass-card">
                <input
                  type="text"
                  placeholder="Search saved words..."
                  className="search-input-full"
                  value={wordSearch}
                  onChange={e => setWordSearch(e.target.value)}
                />
                <div className="select-group">
                  <select className="custom-select" value={wordTypeFilter} onChange={e => setWordTypeFilter(e.target.value)}>
                    <option>All Categories</option>
                    <option>Verb</option>
                    <option>Noun</option>
                    <option>Adjective</option>
                    <option>Adverb</option>
                  </select>
                  <select className="custom-select" value={wordMasteryFilter} onChange={e => setWordMasteryFilter(e.target.value)}>
                    <option>All Mastery</option>
                    <option>Learning</option>
                    <option>Mastered</option>
                  </select>
                </div>
              </div>

              <div className="word-list-grid">
                {words.length === 0 ? (
                  <div className="text-center p-12 glass-card" style={{ gridColumn: '1/-1' }}>
                    <BookOpen size={48} className="text-muted mb-4" />
                    <p className="text-muted">Your wordbook is empty. Add your first word!</p>
                  </div>
                ) : filteredWords.length === 0 ? (
                  <div className="text-center p-12 glass-card" style={{ gridColumn: '1/-1' }}>
                    <p className="text-muted">No words match your search. Try a different keyword.</p>
                  </div>
                ) : (
                  filteredWords.map(word => (
                    <WordCard
                      key={word.id}
                      word={word}
                      onToggle={() => toggleMastery(word.id, word.mastered)}
                      onDelete={() => deleteWord(word.id)}
                    />
                  ))
                )}
              </div>
            </section>
          )
        }

        {activeTab === 'settings' && (
          <section className="settings-view fade-in">
            <div className="view-header">
              <h2 className="gradient-text">Configuration Nucleus</h2>
              <p className="text-muted">Personalize your environment and system parameters.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
              <div className="glass-card p-8">
                <h3 className="section-title mb-6" style={{ color: 'var(--primary)' }}>Personal Identity</h3>
                <div className="flex flex-col gap-5">
                  <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div className="p-3 bg-primary/10 rounded-xl">
                      <User size={20} className="text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] text-muted uppercase font-black tracking-widest mb-1">Display Name</p>
                      <input value={user?.displayName} readOnly className="bg-transparent border-none text-main w-full outline-none font-bold text-lg" />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div className="p-3 bg-primary/10 rounded-xl">
                      <Mail size={20} className="text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] text-muted uppercase font-black tracking-widest mb-1">Secure Email</p>
                      <input value={user?.email} readOnly className="bg-transparent border-none text-main w-full outline-none font-medium" />
                    </div>
                  </div>
                  <button className="primary-btn mt-4 py-4 rounded-2xl font-black tracking-widest">UPDATE IDENTITY</button>
                </div>
              </div>

              <div className="glass-card p-8">
                <h3 className="section-title mb-6" style={{ color: 'var(--primary)' }}>Environmental Parameters</h3>
                <div className="flex flex-col gap-6">
                  <div className="flex justify-between items-center py-4 border-b border-white/5">
                    <div>
                      <p className="font-bold text-lg">Interface Theme</p>
                      <p className="text-xs text-muted">Current Mode: {theme.toUpperCase()}</p>
                    </div>
                    <button onClick={toggleTheme} className="p-4 bg-white/5 border border-white/10 rounded-2xl hover:border-primary/50 transition-all">
                      {theme === 'light' ? <Moon size={24} className="text-primary" /> : <Sun size={24} className="text-primary" />}
                    </button>
                  </div>

                  <div className="flex justify-between items-center py-4 border-b border-white/5">
                    <div>
                      <p className="font-bold text-lg">Sonic Feedback</p>
                      <p className="text-xs text-muted">Audible notifications for academy events.</p>
                    </div>
                    <div className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </div>
                  </div>

                  {viewMode === 'admin' && (
                    <div className="mt-4 p-6 bg-red-500/5 rounded-2xl border border-red-500/20">
                      <p className="font-black text-red-400 mb-2 uppercase tracking-tighter text-sm flex items-center gap-2">
                        <Terminal size={14} /> Master System Override
                      </p>
                      <div className="flex gap-4">
                        <button className="flex-1 py-3 text-[10px] font-bold border border-red-500/30 text-red-400 rounded-xl hover:bg-red-500/10 transition-all tracking-widest" onClick={() => alert('Emergency Lock Initiated')}>EMERGENCY LOCK</button>
                        <button className="flex-1 py-3 text-[10px] font-bold border border-primary/30 text-primary rounded-xl hover:bg-primary/10 transition-all tracking-widest" onClick={() => alert('Generating full system encrypted backup...')}>EXPORT CORE DATA</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {showCelebration && (
        <CelebrationOverlay onClose={() => setShowCelebration(false)} />
      )}
    </div>
  )
}


export default App
