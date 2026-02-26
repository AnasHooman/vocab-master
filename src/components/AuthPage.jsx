import { User, Mail, Lock, ArrowRight, Github, Moon, Sun } from 'lucide-react'

export default function AuthPage({
  authMode, setAuthMode,
  handleAuth, handleGoogleLogin,
  toggleTheme, theme,
  lang, setLang,
  t
}) {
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
          <p className="text-muted">{authMode === 'login' ? t('auth.login.sub') : t('auth.signup.sub')}</p>
        </div>

        <form className="auth-form" onSubmit={handleAuth}>
          {authMode === 'signup' && (
            <div className="input-group">
              <User size={18} />
              <input type="text" name="fullName" placeholder={t('auth.name')} required />
            </div>
          )}
          <div className="input-group">
            <Mail size={18} />
            <input type="email" name="email" placeholder={t('auth.email')} required />
          </div>
          <div className="input-group">
            <Lock size={18} />
            <input type="password" name="password" placeholder={t('auth.password')} required />
          </div>

          <button type="submit" className="primary-btn wide mt-2">
            {authMode === 'login' ? t('auth.signin') : t('auth.create')}
            <ArrowRight size={18} style={{ marginLeft: '8px' }} />
          </button>
        </form>

        <div className="auth-divider">
          <span>{t('auth.or')}</span>
        </div>

        <div className="social-auth">
          <button className="view-btn flex-center gap-2 social-btn" onClick={handleGoogleLogin} type="button">
            <img src="https://www.google.com/favicon.ico" alt="Google" style={{ width: '18px' }} />
            Google
          </button>
          <button className="view-btn flex-center gap-2 social-btn" disabled title="Coming soon" style={{ opacity: 0.5, cursor: 'not-allowed' }} type="button">
            <Github size={18} />
            GitHub
          </button>
        </div>
        <p style={{ textAlign: 'center', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px' }}>{t('auth.social.soon')}</p>

        <p className="auth-footer mt-4">
          {authMode === 'login' ? t('auth.no.account') : t('auth.has.account')}
          <button onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}>
            {authMode === 'login' ? t('auth.signup.link') : t('auth.signin.link')}
          </button>
        </p>

        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '12px' }}>
          <button className="theme-toggle-auth" onClick={toggleTheme}>
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
          <button
            className="theme-toggle-auth"
            onClick={() => setLang(l => l === 'ko' ? 'en' : 'ko')}
            style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.05em' }}
          >
            {lang === 'ko' ? 'EN' : '한'}
          </button>
        </div>
      </div>
    </div>
  )
}
