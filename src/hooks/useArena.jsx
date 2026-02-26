import { useState, useEffect, useRef } from 'react'
import { Award, Swords, Activity, Zap } from 'lucide-react'
import { db } from '../firebase'
import {
  doc, getDoc, updateDoc, addDoc, collection, increment
} from 'firebase/firestore'

export const ARENA_DURATION = 105
export const ARENA_MAX_ROUNDS = 10

export const arenaWords = [
  { kr: '혁신적인', en: 'innovative' },
  { kr: '관점', en: 'perspective' },
  { kr: '협력하다', en: 'collaborate' },
  { kr: '정교한', en: 'sophisticated' },
  { kr: '기본적인', en: 'standard' }
]

export function useArena({ user, errorLogs, activeTab, setShowCelebration }) {
  const [arenaTimeLeft, setArenaTimeLeft] = useState(ARENA_DURATION)
  const [arenaRound, setArenaRound] = useState(1)
  const arenaTimerRef = useRef(null)

  const [arenaStats, setArenaStats] = useState({
    playerHp: 100,
    enemyHp: 100,
    playerScore: 0,
    enemyScore: 0,
    currentWord: { kr: '혁신적인', en: 'innovative' },
    log: [{ text: 'Enter the Arena and start a NEW BATTLE!', type: 'system' }]
  })

  const [monsterGame, setMonsterGame] = useState({
    monsterHp: 100,
    playerHp: 100,
    currentIndex: 0,
    status: 'idle',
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

  const [userAnswer, setUserAnswer] = useState('')

  // ── 헬퍼 함수 ──────────────────────────────────────────────────────────────

  const updateRetention = async (wordId, isCorrect) => {
    if (!wordId || !user) return
    const wordRef = doc(db, 'users', user.uid, 'words', wordId)
    const wordSnap = await getDoc(wordRef)
    if (!wordSnap.exists()) return
    const wordData = wordSnap.data()

    const currentLevel = wordData.retentionLevel || 0
    const nextLevel = isCorrect ? Math.min(5, currentLevel + 1) : Math.max(0, currentLevel - 1)
    const intervals = [1, 3, 7, 14, 30]
    const daysToAdd = isCorrect ? (intervals[nextLevel - 1] || 1) : 1
    const nextReview = new Date()
    nextReview.setDate(nextReview.getDate() + daysToAdd)

    await updateDoc(wordRef, {
      retentionLevel: nextLevel,
      lastTestedAt: new Date(),
      nextReviewAt: nextReview,
      mastered: nextLevel === 5
    })
  }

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
        monsterGame.questions.forEach(q => {
          if (q.wordId) updateRetention(q.wordId, true)
        })
        if (user) {
          updateDoc(doc(db, 'users', user.uid), { 'stats.score': increment(500) })
        }
        setTimeout(() => setShowCelebration(true), 1000)
      } else {
        setMonsterGame(prev => ({ ...prev, monsterHp: newHp, currentIndex: nextIndex }))
      }
    } else {
      if (user) {
        const currentQ = monsterGame.questions[monsterGame.currentIndex]
        addDoc(collection(db, 'error_analysis'), {
          studentId: user.uid,
          studentName: user.displayName,
          wordTopic: currentQ.q,
          timestamp: new Date()
        })
      }
      const newPlayerHp = Math.max(0, monsterGame.playerHp - 25)
      if (newPlayerHp === 0) {
        setMonsterGame(prev => ({ ...prev, playerHp: 0, status: 'lost' }))
      } else {
        setMonsterGame(prev => ({ ...prev, playerHp: newPlayerHp }))
      }
    }
  }

  const startMonsterGame = (setActiveTab) => {
    const myErrors = errorLogs.filter(e => e.studentId === user?.uid)
    let sessionQuestions = []

    if (myErrors.length > 0) {
      sessionQuestions = myErrors.slice(0, 10).map(err => ({
        q: `What was the word you missed: "${err.wordTopic}"?`,
        options: ["Found it!", "Reviewing...", "Corrected", "Mastered"],
        correct: 0
      }))
    } else {
      sessionQuestions = [
        { q: "Translate 'Ambiguous' to Korean", options: ["명확한", "모호한", "비싼", "독점적인"], correct: 1 },
        { q: "Select the synonym for 'Strive'", options: ["Stay", "Sleep", "Effort", "End"], correct: 2 },
        { q: "What does 'Pragmatic' mean?", options: ["실용적인", "성가신", "아름다운", "복잡한"], correct: 0 },
      ]
    }

    setMonsterGame(prev => ({
      ...prev,
      monsterHp: 100,
      playerHp: 100,
      currentIndex: 0,
      status: 'playing',
      questions: sessionQuestions
    }))
    setActiveTab('review-game')
  }

  const resetArena = () => {
    if (arenaTimerRef.current) clearInterval(arenaTimerRef.current)
    setArenaTimeLeft(ARENA_DURATION)
    setArenaRound(1)
    setArenaStats({
      playerHp: 100,
      enemyHp: 100,
      playerScore: 0,
      enemyScore: 0,
      currentWord: arenaWords[0],
      log: [{ text: 'Battle started! Good luck!', type: 'system' }]
    })
  }

  const formatArenaTime = (seconds) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  const handleBattleSubmit = (e) => {
    e.preventDefault()
    if (!userAnswer.trim() || arenaStats.playerHp <= 0 || arenaStats.enemyHp <= 0 || arenaTimeLeft <= 0) return

    const nextRound = arenaRound + 1
    setArenaRound(nextRound)
    if (nextRound > ARENA_MAX_ROUNDS) {
      const playerWins = arenaStats.playerScore >= arenaStats.enemyScore
      setArenaStats(prev => ({
        ...prev,
        enemyHp: playerWins ? 0 : prev.enemyHp,
        playerHp: playerWins ? prev.playerHp : 0,
        log: [{ text: `🏁 FINAL ROUND! ${playerWins ? 'You win!' : 'Liam wins!'}`, type: playerWins ? 'success' : 'error' }, ...prev.log].slice(0, 20)
      }))
      setUserAnswer('')
      return
    }

    const isCorrect = userAnswer.toLowerCase() === arenaStats.currentWord.en.toLowerCase()

    if (isCorrect) {
      const nextWordIndex = Math.floor(Math.random() * arenaWords.length)
      if (arenaStats.currentWord?.id) updateRetention(arenaStats.currentWord.id, true)
      if (user) {
        updateDoc(doc(db, 'users', user.uid), { 'stats.score': increment(200) })
      }
      setArenaStats(prev => {
        const newState = {
          ...prev,
          playerScore: prev.playerScore + 200,
          enemyHp: Math.max(0, prev.enemyHp - 15),
          currentWord: arenaWords[nextWordIndex],
          log: [{ text: `Perfect! "${userAnswer}" is correct! (+200 pts)`, type: 'success' }, ...prev.log].slice(0, 20)
        }
        if (newState.enemyHp === 0) unlockAchievement('fast-learner')
        return newState
      })
    } else {
      setArenaStats(prev => ({
        ...prev,
        playerHp: Math.max(0, prev.playerHp - 10),
        log: [{ text: `"${userAnswer}" is incorrect. (-10 HP)`, type: 'error' }, ...prev.log].slice(0, 20)
      }))
    }
    setUserAnswer('')
  }

  // ── useEffects ──────────────────────────────────────────────────────────────

  // 적 AI 자동 공격
  useEffect(() => {
    let enemyActionTimer
    if (activeTab === 'arena' && arenaStats.playerHp > 0 && arenaStats.enemyHp > 0 && arenaTimeLeft > 0) {
      enemyActionTimer = setInterval(() => {
        const isEnemyCorrect = Math.random() > 0.4
        if (isEnemyCorrect) {
          setArenaStats(prev => ({
            ...prev,
            enemyScore: prev.enemyScore + 150,
            playerHp: Math.max(0, prev.playerHp - 12),
            log: [{ text: `Liam correctly answered! You took 12 damage.`, type: 'error' }, ...prev.log].slice(0, 20)
          }))
        } else {
          setArenaStats(prev => ({
            ...prev,
            log: [{ text: `Liam missed his turn!`, type: 'system' }, ...prev.log].slice(0, 20)
          }))
        }
      }, 5000)
    }
    return () => clearInterval(enemyActionTimer)
  }, [activeTab, arenaStats.playerHp, arenaStats.enemyHp, arenaTimeLeft])

  // 카운트다운 타이머
  useEffect(() => {
    if (arenaTimerRef.current) clearInterval(arenaTimerRef.current)
    const isActive = activeTab === 'arena' && arenaStats.playerHp > 0 && arenaStats.enemyHp > 0 && arenaTimeLeft > 0
    if (!isActive) return

    arenaTimerRef.current = setInterval(() => {
      setArenaTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(arenaTimerRef.current)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(arenaTimerRef.current)
  }, [activeTab, arenaStats.playerHp, arenaStats.enemyHp])

  // 타이머 0 → 점수 기준 승패 결정
  useEffect(() => {
    if (arenaTimeLeft !== 0) return
    if (activeTab !== 'arena') return
    if (arenaStats.playerHp <= 0 || arenaStats.enemyHp <= 0) return

    const playerWins = arenaStats.playerScore >= arenaStats.enemyScore
    setArenaStats(prev => ({
      ...prev,
      enemyHp: playerWins ? 0 : prev.enemyHp,
      playerHp: playerWins ? prev.playerHp : 0,
      log: [{
        text: playerWins
          ? `⏰ TIME'S UP! You win by score! ${arenaStats.playerScore} vs ${arenaStats.enemyScore}`
          : `⏰ TIME'S UP! Liam wins by score! ${arenaStats.enemyScore} vs ${arenaStats.playerScore}`,
        type: playerWins ? 'success' : 'error'
      }, ...prev.log].slice(0, 20)
    }))
  }, [arenaTimeLeft])

  return {
    arenaTimeLeft, arenaRound, arenaTimerRef,
    arenaStats, setArenaStats,
    monsterGame, setMonsterGame,
    achievements,
    userAnswer, setUserAnswer,
    updateRetention, unlockAchievement,
    handleMonsterAnswer, startMonsterGame,
    resetArena, formatArenaTime, handleBattleSubmit,
  }
}
