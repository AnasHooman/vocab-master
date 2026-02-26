// ─── 다국어 번역 테이블 ────────────────────────────────────────────────────────
export const T = {
  en: {
    // Auth
    'auth.login.sub': 'Welcome back! Start learning again.',
    'auth.signup.sub': 'Create your account to start your journey.',
    'auth.name': 'Full Name', 'auth.email': 'Email Address', 'auth.password': 'Password',
    'auth.signin': 'SIGN IN', 'auth.create': 'CREATE ACCOUNT',
    'auth.or': 'OR CONTINUE WITH', 'auth.social.soon': 'GitHub login coming soon',
    'auth.no.account': "Don't have an account?", 'auth.has.account': 'Already have an account?',
    'auth.signup.link': 'Sign Up', 'auth.signin.link': 'Sign In',
    // Nav groups
    'nav.group.perspective': 'PERSPECTIVE', 'nav.group.menu': 'MENU',
    // Teacher nav
    'nav.overview': 'Overview', 'nav.students': 'Students', 'nav.classes': 'Classes',
    'nav.reports': 'Reports', 'nav.diagnostic': 'Diagnostic Center',
    // Admin nav
    'nav.admin.dashboard': 'Dashboard', 'nav.admin.members': 'Member Insights',
    'nav.admin.classes': 'Class Management', 'nav.admin.levels': 'Level Selection Setting',
    'nav.admin.logs': 'Audit Logs',
    // Student nav
    'nav.student.progress': 'My Progress', 'nav.student.levels': 'Level Selection',
    'nav.student.errors': 'Incorrect Answer Note', 'nav.student.arena': 'Arena',
    'nav.student.wordbook': 'My Wordbook', 'nav.student.leaderboard': 'Leaderboard',
    // Common
    'nav.settings': 'Settings', 'btn.logout': 'Log Out',
    'role.admin': 'System Administrator', 'role.teacher': 'Instructor', 'role.student': 'Student',
    'role.student.badge': 'Student Mode', 'role.user.access': 'User Access',
    // Header
    'header.teacher': 'Teacher Dashboard',
    'header.teacher.sub': "Welcome back, here's how your students are performing this week.",
    'header.admin': 'Management', 'header.admin.workspace': 'Workspace',
    'header.admin.sub': "All systems are operational. Ready for deployment.",
    'header.search': 'Search students, classes...',
    // Stats
    'stat.score': 'My Score', 'stat.mastered': 'Mastered Words',
    'stat.rank': 'Global Rank', 'stat.mastery': 'Mastery Rate',
    'stat.avg.score': 'Avg. Score', 'stat.success': 'Success Rate',
    'stat.students': 'Registered Students', 'stat.low': 'Low Progress',
    // Wordbook
    'wordbook.title': 'My Wordbook', 'wordbook.add': '+ Add New Word',
    'wordbook.search': 'Search saved words...', 'wordbook.all.cat': 'All Categories',
    'wordbook.all.mastery': 'All Mastery', 'wordbook.mastered': 'Mastered',
    'wordbook.learning': 'Learning', 'wordbook.empty': 'Your wordbook is empty. Add your first word!',
    'wordbook.no.result': 'No words match your search. Try a different keyword.',
    'wordbook.save': 'SAVE WORD', 'wordbook.saving': 'SAVING...', 'wordbook.cancel': 'CANCEL',
    'wordbook.en': 'English Word', 'wordbook.kr': 'Korean Meaning', 'wordbook.sentence': 'Example Sentence (Optional)',
    // Game
    'game.challenge': 'Cumulative Review Quest',
    'game.due': (n) => `You have ${n} words due for review today!`,
    'game.start': 'START CHALLENGE', 'game.caught.up': 'ALL CAUGHT UP',
    'game.smart.rec': 'Smart Recommendations',
    'game.missed': 'Missed Words Review', 'game.retention': 'Retention Booster',
    // Arena
    'arena.time': 'TIME LEFT', 'arena.round': 'ROUND', 'arena.new.battle': 'NEW BATTLE',
    'arena.victory': 'VICTORY!', 'arena.defeat': 'DEFEAT...',
    'arena.translate': 'Translate to English', 'arena.answer': 'Type your answer...',
    'arena.submit': 'SUBMIT', 'arena.log': 'BATTLE LOG',
    // Settings
    'settings.title': 'Configuration Nucleus', 'settings.sub': 'Personalize your environment and system parameters.',
    'settings.identity': 'Personal Identity', 'settings.env': 'Environmental Parameters',
    'settings.display.name': 'DISPLAY NAME', 'settings.email.label': 'SECURE EMAIL',
    'settings.update': 'UPDATE IDENTITY', 'settings.theme': 'Interface Theme',
    'settings.theme.sub': (t) => `Current Mode: ${t.toUpperCase()}`,
    'settings.sound': 'Sonic Feedback', 'settings.sound.sub': 'Audible notifications for academy events.',
    // Leaderboard
    'leader.title': 'Global Leaderboard', 'leader.sub': 'Real-time rankings based on student performance.',
    // Error note
    'error.title': 'Incorrect Answer Note (오답 노트)', 'error.retest': 'Smart Review Re-test',
    'error.empty': 'Congratulations! You have no incorrect answers to review.',
    // Level
    'level.mastered': 'Mastered', 'level.locked': 'Locked',
  },
  ko: {
    // Auth
    'auth.login.sub': '돌아오셨군요! 다시 학습을 시작하세요.',
    'auth.signup.sub': '계정을 만들고 영단어 학습을 시작하세요.',
    'auth.name': '이름', 'auth.email': '이메일', 'auth.password': '비밀번호',
    'auth.signin': '로그인', 'auth.create': '계정 만들기',
    'auth.or': '또는 계속하기', 'auth.social.soon': 'GitHub 로그인 준비 중',
    'auth.no.account': '계정이 없으신가요?', 'auth.has.account': '이미 계정이 있으신가요?',
    'auth.signup.link': '회원가입', 'auth.signin.link': '로그인',
    // Nav groups
    'nav.group.perspective': '화면 전환', 'nav.group.menu': '메뉴',
    // Teacher nav
    'nav.overview': '개요', 'nav.students': '학생 관리', 'nav.classes': '수업 관리',
    'nav.reports': '리포트', 'nav.diagnostic': '진단 센터',
    // Admin nav
    'nav.admin.dashboard': '대시보드', 'nav.admin.members': '회원 현황',
    'nav.admin.classes': '수업 관리', 'nav.admin.levels': '레벨 설정',
    'nav.admin.logs': '감사 로그',
    // Student nav
    'nav.student.progress': '내 학습 현황', 'nav.student.levels': '레벨 선택',
    'nav.student.errors': '오답 노트', 'nav.student.arena': '대전 경기장',
    'nav.student.wordbook': '내 단어장', 'nav.student.leaderboard': '순위표',
    // Common
    'nav.settings': '설정', 'btn.logout': '로그아웃',
    'role.admin': '시스템 관리자', 'role.teacher': '선생님', 'role.student': '학생',
    'role.student.badge': '학생 모드', 'role.user.access': '사용자 권한',
    // Header
    'header.teacher': '선생님 대시보드',
    'header.teacher.sub': '안녕하세요! 이번 주 학생들의 학습 현황입니다.',
    'header.admin': '관리자', 'header.admin.workspace': '워크스페이스',
    'header.admin.sub': '모든 시스템이 정상 동작 중입니다.',
    'header.search': '학생, 수업 검색...',
    // Stats
    'stat.score': '내 점수', 'stat.mastered': '완료한 단어',
    'stat.rank': '전체 순위', 'stat.mastery': '숙련도',
    'stat.avg.score': '평균 점수', 'stat.success': '성공률',
    'stat.students': '등록 학생 수', 'stat.low': '주의 필요',
    // Wordbook
    'wordbook.title': '내 단어장', 'wordbook.add': '+ 단어 추가',
    'wordbook.search': '저장된 단어 검색...', 'wordbook.all.cat': '전체 품사',
    'wordbook.all.mastery': '전체 상태', 'wordbook.mastered': '완료',
    'wordbook.learning': '학습 중', 'wordbook.empty': '단어장이 비어 있어요. 첫 번째 단어를 추가해 보세요!',
    'wordbook.no.result': '검색 결과가 없습니다. 다른 키워드를 입력해보세요.',
    'wordbook.save': '저장', 'wordbook.saving': '저장 중...', 'wordbook.cancel': '취소',
    'wordbook.en': '영어 단어', 'wordbook.kr': '한국어 뜻', 'wordbook.sentence': '예문 (선택)',
    // Game
    'game.challenge': '누적 복습 퀘스트',
    'game.due': (n) => `오늘 복습할 단어가 ${n}개 있어요!`,
    'game.start': '도전 시작', 'game.caught.up': '모두 완료!',
    'game.smart.rec': '맞춤 추천',
    'game.missed': '오답 단어 복습', 'game.retention': '기억 강화 훈련',
    // Arena
    'arena.time': '남은 시간', 'arena.round': '라운드', 'arena.new.battle': '새 대전',
    'arena.victory': '승리!', 'arena.defeat': '패배...',
    'arena.translate': '영어로 번역하세요', 'arena.answer': '답을 입력하세요...',
    'arena.submit': '제출', 'arena.log': '배틀 로그',
    // Settings
    'settings.title': '환경 설정', 'settings.sub': '나만의 학습 환경을 설정하세요.',
    'settings.identity': '내 정보', 'settings.env': '환경 설정',
    'settings.display.name': '표시 이름', 'settings.email.label': '이메일',
    'settings.update': '정보 업데이트', 'settings.theme': '화면 테마',
    'settings.theme.sub': (t) => `현재 모드: ${t === 'light' ? '라이트' : '다크'}`,
    'settings.sound': '소리 알림', 'settings.sound.sub': '학습 이벤트 알림 소리를 켜거나 끕니다.',
    // Leaderboard
    'leader.title': '전체 순위표', 'leader.sub': '실시간 학습 순위입니다.',
    // Error note
    'error.title': '오답 노트', 'error.retest': '스마트 재시험',
    'error.empty': '오답이 없습니다. 훌륭해요!',
    // Level
    'level.mastered': '완료', 'level.locked': '잠김',
  }
}
