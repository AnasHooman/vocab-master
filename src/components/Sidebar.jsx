import {
  LayoutDashboard, Users, School, BarChart3, Settings, LogOut,
  Crown, Terminal, Activity, Award, BookOpen, Swords, ShieldCheck
} from 'lucide-react'
import NavItem from './ui/NavItem'

export default function Sidebar({
  user, viewMode, setViewMode,
  activeTab, setActiveTab,
  isMobileMenuOpen, setIsMobileMenuOpen,
  handleLogout, t
}) {
  const nav = (tab) => { setActiveTab(tab); setIsMobileMenuOpen(false) }
  const switchView = (mode, tab) => { setViewMode(mode); setActiveTab(tab); setIsMobileMenuOpen(false) }

  return (
    <aside className={`sidebar ${isMobileMenuOpen ? 'open' : ''}`}>
      <div className="logo" style={{ cursor: 'pointer' }} onClick={() => {
        if (viewMode === 'admin') setActiveTab('admin-dashboard')
        else if (viewMode === 'teacher') setActiveTab('overview')
        else setActiveTab('my-progress')
      }}>
        <div className="logo-box">V</div>
        <span className="gradient-text" style={{ letterSpacing: '-0.5px' }}>VocabMaster</span>
      </div>

      <nav className="nav-list">
        <div className="nav-group-label">{t('nav.group.perspective')}</div>

        {user?.role === 'admin' ? (
          <div className={`mode-toggle ${viewMode}`}>
            <button className={viewMode === 'admin' ? 'active' : ''} onClick={() => switchView('admin', 'admin-dashboard')}>Admin</button>
            <button className={viewMode === 'teacher' ? 'active' : ''} onClick={() => switchView('teacher', 'overview')}>Teacher</button>
            <button className={viewMode === 'student' ? 'active' : ''} onClick={() => switchView('student', 'my-progress')}>Student</button>
          </div>
        ) : user?.role === 'teacher' ? (
          <div className={`mode-toggle ${viewMode}`}>
            <button className={viewMode === 'teacher' ? 'active' : ''} onClick={() => switchView('teacher', 'overview')}>Teacher</button>
            <button className={viewMode === 'student' ? 'active' : ''} onClick={() => switchView('student', 'my-progress')}>Student</button>
          </div>
        ) : (
          <div className="role-badge-premium">
            <div className="badge-icon-wrapper"><ShieldCheck size={18} /></div>
            <div className="badge-text-group">
              <span className="badge-label">{t('role.user.access')}</span>
              <div className="badge-status">
                <div className="status-dot"></div>
                {t('role.student.badge')}
              </div>
            </div>
          </div>
        )}

        <div className="nav-group-label" style={{ marginTop: '1.5rem' }}>{t('nav.group.menu')}</div>

        {viewMode === 'teacher' ? (
          <>
            <NavItem icon={<LayoutDashboard size={20} />} label={t('nav.overview')} active={activeTab === 'overview'} onClick={() => nav('overview')} />
            <NavItem icon={<Users size={20} />} label={t('nav.students')} active={activeTab === 'students'} onClick={() => nav('students')} />
            <NavItem icon={<School size={20} />} label={t('nav.classes')} active={activeTab === 'classes'} onClick={() => nav('classes')} />
            <NavItem icon={<BarChart3 size={20} />} label={t('nav.reports')} active={activeTab === 'reports'} onClick={() => nav('reports')} />
            <NavItem icon={<Activity size={20} />} label={t('nav.diagnostic')} active={activeTab === 'diagnostic-center'} onClick={() => nav('diagnostic-center')} />
          </>
        ) : viewMode === 'admin' ? (
          <>
            <NavItem icon={<Crown size={20} />} label={t('nav.admin.dashboard')} active={activeTab === 'admin-dashboard'} onClick={() => nav('admin-dashboard')} />
            <NavItem icon={<Users size={20} />} label={t('nav.admin.members')} active={activeTab === 'master-control'} onClick={() => nav('master-control')} />
            <NavItem icon={<School size={20} />} label={t('nav.admin.classes')} active={activeTab === 'master-classes'} onClick={() => nav('master-classes')} />
            <NavItem icon={<Award size={20} />} label={t('nav.admin.levels')} active={activeTab === 'level-settings'} onClick={() => nav('level-settings')} />
            <NavItem icon={<Terminal size={20} />} label={t('nav.admin.logs')} active={activeTab === 'audit-logs'} onClick={() => nav('audit-logs')} />
          </>
        ) : (
          <>
            <NavItem icon={<LayoutDashboard size={20} />} label={t('nav.student.progress')} active={activeTab === 'my-progress'} onClick={() => nav('my-progress')} />
            <NavItem icon={<Award size={20} />} label={t('nav.student.levels')} active={activeTab === 'levels'} onClick={() => nav('levels')} />
            <NavItem icon={<BookOpen size={20} />} label={t('nav.student.errors')} active={activeTab === 'error-note'} onClick={() => nav('error-note')} />
            <NavItem icon={<Swords size={20} />} label={t('nav.student.arena')} active={activeTab === 'arena'} onClick={() => nav('arena')} />
            <NavItem icon={<BookOpen size={20} />} label={t('nav.student.wordbook')} active={activeTab === 'wordbook'} onClick={() => nav('wordbook')} />
            <NavItem icon={<BarChart3 size={20} />} label={t('nav.student.leaderboard')} active={activeTab === 'leaderboard'} onClick={() => nav('leaderboard')} />
          </>
        )}
      </nav>

      <div className="sidebar-footer">
        <NavItem icon={<Settings size={20} />} label={t('nav.settings')} active={activeTab === 'settings'} onClick={() => nav('settings')} />
        <div className="profile-card">
          <div className="avatar">{user?.displayName?.[0] || 'U'}</div>
          <div className="profile-info">
            <p className="name">{user?.displayName || 'User'}</p>
            <p className="role">{viewMode === 'admin' ? t('role.admin') : viewMode === 'teacher' ? t('role.teacher') : t('role.student')}</p>
          </div>
        </div>
        <button
          className="view-btn flex-center gap-2 mt-2"
          style={{ color: '#ff4757', borderColor: '#ff4757', width: '100%' }}
          onClick={handleLogout}
        >
          <LogOut size={18} />
          {t('btn.logout')}
        </button>
      </div>
    </aside>
  )
}
