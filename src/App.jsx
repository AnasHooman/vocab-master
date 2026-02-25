import { useState, useEffect, useRef } from 'react'
import {
  LayoutDashboard,
  Users,
  School,
  BarChart3,
  Settings,
  LogOut,
  Bell,
  Search,
  ChevronRight,
  TrendingUp,
  Award,
  AlertCircle,
  Swords,
  Activity,
  Zap,
  Sun,
  Moon,
  BookOpen,
  Volume2,
  Trash2,
  Lock,
  Mail,
  ArrowRight,
  Github,
  User,
  ShieldCheck
} from 'lucide-react'
import './App.css'
import { auth, db } from './firebase'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile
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
  const [viewMode, setViewMode] = useState('teacher') // 'teacher' or 'student'
  const [showCelebration, setShowCelebration] = useState(false)
  const [theme, setTheme] = useState('light')
  const [userAnswer, setUserAnswer] = useState('')

  // Auth State & Data Listener
  useEffect(() => {
    let unsubscribeWords = () => { }
    let unsubscribeLeaderboard = () => { }

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsLoggedIn(true)
        setUser(user)

        // Listen to User Role & Data
        const userDocRef = doc(db, 'users', user.uid)
        getDoc(userDocRef).then((docSnap) => {
          if (docSnap.exists()) {
            const userData = docSnap.data()
            setViewMode(userData.role === 'teacher' ? 'teacher' : 'student')
            if (userData.role === 'student') {
              setActiveTab('my-progress')
            } else {
              setActiveTab('overview')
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
      } else {
        setIsLoggedIn(false)
        setUser(null)
        setWords([])
        setLeaderboard([])
        unsubscribeWords()
        unsubscribeLeaderboard()
      }
      setLoading(false)
    })

    return () => {
      unsubscribeAuth()
      unsubscribeWords()
      unsubscribeLeaderboard()
    }
  }, [])

  const addWord = async (e) => {
    e.preventDefault()
    const en = e.target.en.value
    const kr = e.target.kr.value
    const type = e.target.type.value

    try {
      await addDoc(collection(db, 'users', user.uid, 'words'), {
        en, kr, type,
        mastered: false,
        createdAt: new Date()
      })
      setIsAddingWord(false)
    } catch (error) {
      alert(error.message)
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

  const handleLogout = () => signOut(auth)
  const [arenaStats, setArenaStats] = useState({
    playerHp: 90,
    enemyHp: 75,
    playerScore: 850,
    enemyScore: 720,
    currentWord: { kr: '혁신적인', en: 'innovative' },
    log: [
      { text: 'Sophia correctly answered "innovative" (+150 pts)', type: 'system' },
      { text: 'Liam correctly answered "perspective" (+120 pts)', type: 'system' }
    ]
  })

  const [monsterGame, setMonsterGame] = useState({
    monsterHp: 100,
    playerHp: 100,
    currentIndex: 0,
    status: 'idle', // 'playing', 'won', 'lost'
    questions: [
      { q: "Translate 'Ambiguous' to Korean", options: ["명확한", "모호한", "비싼", "독점적인"], correct: 1 },
      { q: "Select the synonym for 'Strive'", options: ["Stay", "Sleep", "Effort", "End"], correct: 2 },
      { q: "What does 'Pragmatic' mean?", options: ["실용적인", "성가신", "아름다운", "복잡한"], correct: 0 },
    ]
  })

  const [achievements, setAchievements] = useState([
    { id: 'first-win', title: 'First Victory', icon: <Award size={32} />, unlocked: true, desc: 'Win your first battle' },
    { id: 'monster-slayer', title: 'Monster Slayer', icon: <Swords size={32} />, unlocked: false, desc: 'Defeat a level boss' },
    { id: 'streak-master', title: 'Streak Master', icon: <Activity size={32} />, unlocked: true, desc: 'Maintain a 10-day streak' },
    { id: 'fast-learner', title: 'Fast Learner', icon: <Zap size={32} />, unlocked: false, desc: 'Complete 5 levels' },
  ])

  const unlockAchievement = (id) => {
    setAchievements(prev => prev.map(ach =>
      ach.id === id ? { ...ach, unlocked: true } : ach
    ))
  }

  const handleMonsterAnswer = (index) => {
    const isCorrect = index === monsterGame.questions[monsterGame.currentIndex].correct

    if (isCorrect) {
      const newHp = Math.max(0, monsterGame.monsterHp - 35)
      const nextIndex = monsterGame.currentIndex + 1

      if (newHp === 0 || nextIndex >= monsterGame.questions.length) {
        setMonsterGame(prev => ({ ...prev, monsterHp: Math.max(0, newHp), status: 'won' }))
        unlockAchievement('monster-slayer')

        // Update Persistent Score
        updateDoc(doc(db, 'users', user.uid), {
          'stats.score': increment(500)
        })

        setTimeout(() => setShowCelebration(true), 1000)
      } else {
        setMonsterGame(prev => ({ ...prev, monsterHp: newHp, currentIndex: nextIndex }))
      }
    } else {
      const newPlayerHp = Math.max(0, monsterGame.playerHp - 25)
      if (newPlayerHp === 0) {
        setMonsterGame(prev => ({ ...prev, playerHp: 0, status: 'lost' }))
      } else {
        setMonsterGame(prev => ({ ...prev, playerHp: newPlayerHp }))
      }
    }
  }

  const startMonsterGame = () => {
    setMonsterGame(prev => ({ ...prev, monsterHp: 100, playerHp: 100, currentIndex: 0, status: 'playing' }))
    setActiveTab('review-game')
  }

  const resetArena = () => {
    setArenaStats({
      playerHp: 100,
      enemyHp: 100,
      playerScore: 0,
      enemyScore: 0,
      currentWord: arenaWords[0],
      log: [{ text: 'Battle started! Good luck!', type: 'system' }]
    })
  }

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  const arenaWords = [
    { kr: '혁신적인', en: 'innovative' },
    { kr: '관점', en: 'perspective' },
    { kr: '협력하다', en: 'collaborate' },
    { kr: '정교한', en: 'sophisticated' },
    { kr: '기본적인', en: 'standard' }
  ]

  // Arena Automation
  useEffect(() => {
    let enemyActionTimer;
    if (activeTab === 'arena' && arenaStats.playerHp > 0 && arenaStats.enemyHp > 0) {
      enemyActionTimer = setInterval(() => {
        const isEnemyCorrect = Math.random() > 0.4
        if (isEnemyCorrect) {
          setArenaStats(prev => ({
            ...prev,
            enemyScore: prev.enemyScore + 150,
            playerHp: Math.max(0, prev.playerHp - 12),
            log: [{ text: `Liam correctly answered! You took 12 damage.`, type: 'error' }, ...prev.log]
          }))
        } else {
          setArenaStats(prev => ({
            ...prev,
            log: [{ text: `Liam missed his turn!`, type: 'system' }, ...prev.log]
          }))
        }
      }, 5000)
    }
    return () => clearInterval(enemyActionTimer)
  }, [activeTab, arenaStats.playerHp, arenaStats.enemyHp])

  const handleBattleSubmit = (e) => {
    e.preventDefault()
    if (!userAnswer.trim() || arenaStats.playerHp <= 0 || arenaStats.enemyHp <= 0) return

    const isCorrect = userAnswer.toLowerCase() === arenaStats.currentWord.en.toLowerCase()

    if (isCorrect) {
      const nextWordIndex = Math.floor(Math.random() * arenaWords.length)

      // Update Persistent Score
      updateDoc(doc(db, 'users', user.uid), {
        'stats.score': increment(200)
      })

      setArenaStats(prev => {
        const newState = {
          ...prev,
          playerScore: prev.playerScore + 200,
          enemyHp: Math.max(0, prev.enemyHp - 15),
          currentWord: arenaWords[nextWordIndex],
          log: [{ text: `Perfect! "${userAnswer}" is correct! (+200 pts)`, type: 'success' }, ...prev.log]
        }
        if (newState.enemyHp === 0) {
          unlockAchievement('fast-learner') // Shortcut for testing
        }
        return newState
      })
    } else {
      setArenaStats(prev => ({
        ...prev,
        playerHp: Math.max(0, prev.playerHp - 10),
        log: [{ text: `"${userAnswer}" is incorrect. (-10 HP)`, type: 'error' }, ...prev.log]
      }))
    }
    setUserAnswer('')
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
      <div className="auth-page" data-theme={theme}>
        <div className="auth-background">
          <div className="blob"></div>
          <div className="blob second"></div>
          <div className="blob third"></div>
        </div>

        <div className="auth-card glass-card fade-in">
          <div className="auth-header">
            <div className="logo-box large">V</div>
            <h1 className="gradient-text mt-2">VocabMaster</h1>
            <p className="text-muted">{authMode === 'login' ? 'Welcome back! Start learning again.' : 'Create your account to start your journey.'}</p>
          </div>

          <form className="auth-form" onSubmit={handleAuth}>
            {authMode === 'signup' && (
              <div className="input-group">
                <User size={18} />
                <input type="text" name="fullName" placeholder="Full Name" required />
              </div>
            )}
            <div className="input-group">
              <Mail size={18} />
              <input type="email" name="email" placeholder="Email Address" required />
            </div>
            <div className="input-group">
              <Lock size={18} />
              <input type="password" name="password" placeholder="Password" required />
            </div>

            <button type="submit" className="primary-btn wide mt-2">
              {authMode === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'}
              <ArrowRight size={18} style={{ marginLeft: '8px' }} />
            </button>
          </form>

          <div className="auth-divider">
            <span>OR CONTINUE WITH</span>
          </div>

          <div className="social-auth">
            <button className="view-btn flex-center gap-2 social-btn">
              <img src="https://www.google.com/favicon.ico" alt="Google" style={{ width: '18px' }} />
              Google
            </button>
            <button className="view-btn flex-center gap-2 social-btn">
              <Github size={18} />
              GitHub
            </button>
          </div>

          <p className="auth-footer mt-4">
            {authMode === 'login' ? "Don't have an account?" : "Already have an account?"}
            <button onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}>
              {authMode === 'login' ? 'Sign Up' : 'Sign In'}
            </button>
          </p>

          <button className="theme-toggle-auth" onClick={toggleTheme}>
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="app-layout" data-theme={theme}>
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-box">V</div>
          <span className="gradient-text">VocabMaster</span>
        </div>

        <nav className="nav-list">
          <div className="nav-group-label">PERSPECTIVE</div>
          {user?.role === 'teacher' ? (
            <div className={`mode-toggle ${viewMode}`}>
              <button className={viewMode === 'teacher' ? 'active' : ''} onClick={() => { setViewMode('teacher'); setActiveTab('overview'); }}>Teacher</button>
              <button className={viewMode === 'student' ? 'active' : ''} onClick={() => { setViewMode('student'); setActiveTab('my-progress'); }}>Student</button>
            </div>
          ) : (
            <div className="role-badge-premium">
              <div className="badge-icon-wrapper">
                <ShieldCheck size={18} />
              </div>
              <div className="badge-text-group">
                <span className="badge-label">User Access</span>
                <div className="badge-status">
                  <div className="status-dot"></div>
                  Student Mode
                </div>
              </div>
            </div>
          )}

          <div className="nav-group-label" style={{ marginTop: '1.5rem' }}>MENU</div>
          {viewMode === 'teacher' ? (
            <>
              <NavItem
                icon={<LayoutDashboard size={20} />}
                label="Overview"
                active={activeTab === 'overview'}
                onClick={() => setActiveTab('overview')}
              />
              <NavItem
                icon={<Users size={20} />}
                label="Students"
                active={activeTab === 'students'}
                onClick={() => setActiveTab('students')}
              />
              <NavItem
                icon={<School size={20} />}
                label="Classes"
                active={activeTab === 'classes'}
                onClick={() => setActiveTab('classes')}
              />
              <NavItem
                icon={<BarChart3 size={20} />}
                label="Reports"
                active={activeTab === 'reports'}
                onClick={() => setActiveTab('reports')}
              />
            </>
          ) : (
            <>
              <NavItem
                icon={<LayoutDashboard size={20} />}
                label="My Progress"
                active={activeTab === 'my-progress'}
                onClick={() => setActiveTab('my-progress')}
              />
              <NavItem
                icon={<Award size={20} />}
                label="Level Selection"
                active={activeTab === 'levels'}
                onClick={() => setActiveTab('levels')}
              />
              <NavItem
                icon={<Swords size={20} />}
                label="Arena"
                active={activeTab === 'arena'}
                onClick={() => setActiveTab('arena')}
              />
              <NavItem
                icon={<BookOpen size={20} />}
                label="My Wordbook"
                active={activeTab === 'wordbook'}
                onClick={() => setActiveTab('wordbook')}
              />
              <NavItem
                icon={<BarChart3 size={20} />}
                label="Leaderboard"
                active={activeTab === 'leaderboard'}
                onClick={() => setActiveTab('leaderboard')}
              />
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <NavItem icon={<Settings size={20} />} label="Settings" />
          <div className="profile-card">
            <div className="avatar">{user?.displayName?.[0] || 'U'}</div>
            <div className="profile-info">
              <p className="name">{user?.displayName || 'User'}</p>
              <p className="role">{viewMode === 'teacher' ? 'Instructor' : 'Student'}</p>
            </div>
          </div>
          <button className="view-btn flex-center gap-2 mt-2" style={{ color: '#ff4757', borderColor: '#ff4757', width: '100%' }} onClick={handleLogout}>
            <LogOut size={18} />
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content fade-in">
        <header className="header">
          <div className="header-left">
            {viewMode === 'teacher' ? (
              <>
                <h1>Teacher Dashboard</h1>
                <p className="text-muted">Welcome back, here's how your students are performing this week.</p>
              </>
            ) : (
              <>
                <h1>Welcome, <span className="gradient-text">{user?.displayName || 'Student'}</span></h1>
                <p className="text-muted">You're on a 24-day streak! Keep up the great work.</p>
              </>
            )}
          </div>
          <div className="header-right">
            <div className="search-bar">
              <Search size={18} />
              <input type="text" placeholder="Search students, classes..." />
            </div>
            <button className="icon-btn" onClick={toggleTheme}>
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            <button className="icon-btn">
              <Bell size={20} />
              <span className="notification-dot"></span>
            </button>
          </div>
        </header>

        {/* Teacher View Tabs */}
        {viewMode === 'teacher' && activeTab === 'overview' && (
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
                    <StreakItem key={st.id} name={st.displayName} streak={`${st.stats?.score.toLocaleString()} pts`} avatar={st.displayName[0]} />
                  ))}
                </div>
              </div>

              {/* Student Status Table */}
              <div className="status-section glass-card full-width">
                <div className="section-header">
                  <h3>Student Status</h3>
                  <span className="text-muted">Showing 4 of 142 students</span>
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
        )}

        {viewMode === 'teacher' && activeTab === 'students' && (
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
                  <StudentRowExtended name="Sophia Martinez" cls="Class 1-A" growth="+12%" last="98/100" />
                  <StudentRowExtended name="Liam Wilson" cls="Class 1-A" growth="+5%" last="82/100" />
                  <StudentRowExtended name="Noah Garcia" cls="Class 2-B" growth="-3%" last="45/100" />
                  <StudentRowExtended name="Emma Thompson" cls="Class 3-C" growth="+8%" last="91/100" />
                </tbody>
              </table>
            </div>
          </section>
        )}

        {viewMode === 'teacher' && activeTab === 'classes' && (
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
        )}

        {viewMode === 'teacher' && activeTab === 'reports' && (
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
        )}

        {/* Student View Tabs */}
        {viewMode === 'student' && activeTab === 'my-progress' && (
          <section className="student-dashboard fade-in">
            <div className="stats-grid">
              <StatCard label="My Score" value="920" icon={<TrendingUp size={20} />} color="purple" />
              <StatCard label="Completed" value="45" icon={<Award size={20} />} color="blue" />
              <StatCard label="Global Rank" value="#12" icon={<TrendingUp size={20} />} color="orange" />
              <StatCard label="Mastery" value="78%" icon={<TrendingUp size={20} />} color="red" />
            </div>

            <div className="dashboard-grid">
              <div className="learning-recommendation glass-card">
                <div className="section-header">
                  <h3>Special Study Mode</h3>
                </div>
                <div className="monster-slayer-banner glass-card" onClick={startMonsterGame}>
                  <div className="banner-content">
                    <h4 className="gradient-text">Monster Slayer Review</h4>
                    <p className="text-muted">Review {monsterGame.questions.length} weak words to defeat the level boss!</p>
                    <button className="primary-btn mini">START CHALLENGE</button>
                  </div>
                  <div className="monster-icon">👾</div>
                </div>

                <h3 className="mt-4">Recommended for You</h3>
                <div className="rec-list mt-2">
                  <RecommendationItem title="Advanced Business Verbs" count="24 Words" color="purple" />
                  <RecommendationItem title="Common Idioms Phase 2" count="12 Phrases" color="blue" />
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
        )}

        {viewMode === 'student' && activeTab === 'review-game' && (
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
        )}

        {viewMode === 'student' && activeTab === 'levels' && (
          <section className="level-selection fade-in">
            <div className="level-grid">
              <LevelCard level="1" title="Novice Explorer" words="50" status="Completed" progress={100} onReview={() => setShowCelebration(true)} />
              <LevelCard level="2" title="Word Weaver" words="120" status="In Progress" progress={65} onReview={() => setShowCelebration(true)} />
              <LevelCard level="3" title="Fluent Speaker" words="200" status="Locked" progress={0} onReview={() => setShowCelebration(true)} />
              <LevelCard level="4" title="Master Polyglot" words="500" status="Locked" progress={0} onReview={() => setShowCelebration(true)} />
            </div>
          </section>
        )}

        {viewMode === 'student' && activeTab === 'arena' && (
          <section className="arena-view fade-in">
            {arenaStats.playerHp <= 0 || arenaStats.enemyHp <= 0 ? (
              <div className="battle-arena glass-card">
                <div className="game-result">
                  <h2 className={arenaStats.playerHp > 0 ? "gradient-text" : "text-danger"}>
                    {arenaStats.playerHp > 0 ? "VICTORY!" : "DEFEAT..."}
                  </h2>
                  <p>{arenaStats.playerHp > 0 ? "You dominated the arena!" : "Liam outplayed you this time."}</p>
                  <div className="reward-summary">
                    <div className="reward-item"><span>Score</span><strong>{arenaStats.playerScore}</strong></div>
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
                    <span className="timer-value">01:45</span>
                  </div>
                  <div className="battle-status">
                    <span className="vs-badge">VS</span>
                    <p>Real-time 1:1 Word Battle</p>
                  </div>
                  <div className="battle-round">
                    <span className="round-label">ROUND</span>
                    <span className="round-value">04 / 10</span>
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
        )}
        {viewMode === 'student' && activeTab === 'leaderboard' && (
          <section className="leaderboard-view fade-in">
            <div className="view-header">
              <h2>Global Leaderboard</h2>
              <p className="text-muted">Real-time rankings based on student performance.</p>
            </div>

            {/* Podium */}
            <div className="podium-container">
              {leaderboard[1] && (
                <div className="podium-item second">
                  <div className="podium-avatar">{leaderboard[1].displayName[0]}</div>
                  <div className="podium-rank">2</div>
                  <p className="podium-name">{leaderboard[1].displayName}</p>
                  <p className="podium-score">{leaderboard[1].stats.score.toLocaleString()}</p>
                </div>
              )}
              {leaderboard[0] && (
                <div className="podium-item first">
                  <div className="podium-avatar">{leaderboard[0].displayName[0]}</div>
                  <div className="crown-mini">👑</div>
                  <div className="podium-rank">1</div>
                  <p className="podium-name">{leaderboard[0].displayName}</p>
                  <p className="podium-score">{leaderboard[0].stats.score.toLocaleString()}</p>
                </div>
              )}
              {leaderboard[2] && (
                <div className="podium-item third">
                  <div className="podium-avatar">{leaderboard[2].displayName[0]}</div>
                  <div className="podium-rank">3</div>
                  <p className="podium-name">{leaderboard[2].displayName}</p>
                  <p className="podium-score">{leaderboard[2].stats.score.toLocaleString()}</p>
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
                      name={player.displayName}
                      score={player.stats.score.toLocaleString()}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {viewMode === 'student' && activeTab === 'wordbook' && (
          <section className="wordbook-view fade-in">
            <div className="view-header">
              <h2>My Wordbook</h2>
              <div className="header-actions">
                <button className="primary-btn" onClick={() => setIsAddingWord(true)}>Add New Word</button>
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
                  <div className="flex-center gap-2 mt-4">
                    <button type="submit" className="primary-btn mini">SAVE WORD</button>
                    <button type="button" className="view-btn mini" onClick={() => setIsAddingWord(false)}>CANCEL</button>
                  </div>
                </form>
              </div>
            )}

            <div className="filter-bar glass-card">
              <input type="text" placeholder="Search saved words..." className="search-input-full" />
              <div className="select-group">
                <select className="custom-select"><option>All Categories</option><option>Verb</option><option>Noun</option><option>Adjective</option></select>
                <select className="custom-select"><option>All Mastery</option><option>Learning</option><option>Mastered</option></select>
              </div>
            </div>

            <div className="word-list-grid">
              {words.length === 0 ? (
                <div className="text-center p-12 glass-card" style={{ gridColumn: '1/-1' }}>
                  <BookOpen size={48} className="text-muted mb-4" />
                  <p className="text-muted">Your wordbook is empty. Add your first word!</p>
                </div>
              ) : (
                words.map(word => (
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
        )}

        {showCelebration && (
          <CelebrationOverlay onClose={() => setShowCelebration(false)} />
        )}
      </main>
    </div>
  )
}

function NavItem({ icon, label, active, onClick }) {
  return (
    <div className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}>
      {icon}
      <span>{label}</span>
    </div>
  )
}

function StatCard({ label, value, trend, icon, color }) {
  return (
    <div className={`stat-card glass-card border-${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-details">
        <p className="stat-label">{label}</p>
        <h2 className="stat-value">{value}</h2>
        {trend !== "0" && <span className="stat-trend">{trend}</span>}
      </div>
    </div>
  )
}

function StreakItem({ name, streak, avatar }) {
  return (
    <div className="streak-item">
      <div className="streak-avatar">{avatar}</div>
      <div className="streak-info">
        <p className="streak-name">{name}</p>
        <p className="streak-count">{streak} Streak</p>
      </div>
      <ChevronRight size={16} className="text-muted" />
    </div>
  )
}

function StudentRow({ name, activity, progress, status, onReward }) {
  return (
    <tr className="student-row">
      <td>
        <div className="student-info">
          <div className="mini-avatar">{name[0]}</div>
          <span>{name}</span>
        </div>
      </td>
      <td><span className="text-muted">{activity}</span></td>
      <td className="progress-cell">
        <div className="progress-bar-bg">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
        </div>
        <span className="progress-text">{progress}%</span>
      </td>
      <td><span className={`status-pill ${status.toLowerCase().replace(' ', '-')}`}>{status}</span></td>
      <td>
        <button className="view-btn mini" onClick={onReward}>REWARD</button>
      </td>
    </tr>
  )
}

function RecommendationItem({ title, count, color }) {
  return (
    <div className="rec-item glass-card">
      <div className={`rec-icon bg-${color}`}><Activity size={18} color="white" /></div>
      <div className="rec-info">
        <p className="rec-title">{title}</p>
        <p className="rec-count">{count}</p>
      </div>
      <button className="primary-btn mini">Start</button>
    </div>
  )
}

function LevelCard({ level, title, words, status, progress, onReview }) {
  return (
    <div className={`level-card glass-card ${status.toLowerCase().replace(' ', '-')}`}>
      <div className="level-badge">LEVEL {level}</div>
      <h3 className="level-title">{title}</h3>
      <p className="text-muted">{words} Words</p>
      <div className="level-progress-area">
        <div className="progress-container">
          <div className="progress-bar" style={{ width: `${progress}%` }}></div>
        </div>
        <span className="status-label">{status}</span>
      </div>
      <button
        className={`primary-btn ${status === 'Locked' ? 'disabled' : ''}`}
        onClick={() => status === 'Completed' ? onReview() : null}
      >
        {status === 'Completed' ? 'Review' : 'Enter'}
      </button>
    </div>
  )
}

function ArenaPlayer({ name, score, hp, avatar, isLeft, isCurrent }) {
  return (
    <div className={`arena-player ${isLeft ? 'left' : 'right'} ${isCurrent ? 'current' : ''}`}>
      <div className="player-profile">
        <div className="player-avatar glass-card">{avatar}</div>
        <div className="player-meta">
          <p className="player-name">{name}</p>
          <p className="player-score">{score.toLocaleString()} PTS</p>
        </div>
      </div>
      <div className="health-system">
        <div className="hp-bar-outer">
          <div className="hp-bar-inner" style={{ width: `${hp}%` }}></div>
        </div>
        <span className="hp-value">HP {hp}/100</span>
      </div>
    </div>
  )
}

function StudentRowExtended({ name, cls, growth, last }) {
  return (
    <tr className="student-row">
      <td>
        <div className="student-info">
          <div className="mini-avatar">{name[0]}</div>
          <span>{name}</span>
        </div>
      </td>
      <td>{cls}</td>
      <td className={growth.startsWith('+') ? 'text-success' : 'text-danger'}>{growth}</td>
      <td>{last}</td>
      <td><button className="view-btn">Edit</button></td>
    </tr>
  )
}

function ClassCard({ title, students, avgScore, trend }) {
  return (
    <div className="level-card glass-card">
      <h3 className="level-title">{title}</h3>
      <p className="text-muted">{students} Students</p>
      <div className="level-progress-area">
        <p>Average Score: <strong>{avgScore}</strong></p>
      </div>
      <button className="primary-btn">Manage Class</button>
    </div>
  )
}

function ReportCard({ title, value, icon, trend, color }) {
  return (
    <div className={`stat-card glass-card border-${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-details">
        <p className="stat-label">{title}</p>
        <h2 className="stat-value">{value}</h2>
        <span className="stat-trend">{trend}</span>
      </div>
    </div>
  )
}

function CelebrationOverlay({ onClose }) {
  return (
    <div className="celebration-overlay">
      <div className="celebration-card glass-card fade-in-up">
        <div className="confetti-sim">🎊✨🎉</div>
        <div className="crown-icon">👑</div>
        <h2 className="title-font">LEVEL UP!</h2>
        <p className="text-muted">Congratulations! You've mastered Level 1.</p>
        <div className="reward-summary">
          <div className="reward-item"><span>XP</span><strong>+500</strong></div>
          <div className="reward-item"><span>Gems</span><strong>+50</strong></div>
        </div>
        <button className="primary-btn wide" onClick={onClose}>CONTINUE JOURNEY</button>
      </div>
    </div>
  )
}

function WordCard({ word, onToggle, onDelete }) {
  return (
    <div className={`word-card glass-card ${word.mastered ? 'mastered' : ''}`}>
      <div className="word-header">
        <span className="word-type">{word.type}</span>
        <div className="word-actions">
          <Volume2 size={18} className="icon-btn-lite" />
          <Trash2 size={18} className="icon-btn-lite" onClick={onDelete} />
        </div>
      </div>
      <div className="word-content">
        <h3 className="word-en">{word.en}</h3>
        <p className="word-kr">{word.kr}</p>
      </div>
      <div className="word-footer">
        <label className="mastery-toggle">
          <input
            type="checkbox"
            checked={word.mastered}
            onChange={onToggle}
          />
          <span className="toggle-text">{word.mastered ? 'Mastered' : 'Learning'}</span>
        </label>
      </div>
    </div>
  )
}

function LeaderboardRow({ rank, name, score }) {
  return (
    <tr className="student-row">
      <td className="rank-cell">#{rank}</td>
      <td>
        <div className="student-info">
          <div className="mini-avatar">{name[0]}</div>
          <span>{name}</span>
        </div>
      </td>
      <td className="score-cell">{score}</td>
    </tr>
  )
}

export default App
