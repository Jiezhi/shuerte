import { useEffect, useRef } from 'react'
import { Celebration } from '../components/Celebration'
import { StarRating } from '../components/StarRating'
import { sfx } from '../services/sfx'
import { tts } from '../services/tts'
import type { SpeechLang } from '../types/game'
import type { RoundOutcome } from './GameScreen'
import styles from './ResultsScreen.module.css'

const PRAISE: Readonly<Record<1 | 2 | 3, Readonly<Record<SpeechLang, string>>>> = {
  1: { 'zh-CN': '完成啦，继续加油！', 'en-US': 'All done, great try!' },
  2: { 'zh-CN': '真不错！', 'en-US': 'Nice work!' },
  3: { 'zh-CN': '太棒了！', 'en-US': 'Amazing!' },
}

function formatSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)} 秒`
}

interface ResultsScreenProps {
  readonly outcome: RoundOutcome
  readonly stars: 1 | 2 | 3
  readonly isBest: boolean
  readonly lang: SpeechLang
  readonly voiceOn: boolean
  readonly onReplay: () => void
  readonly onHome: () => void
}

export function ResultsScreen({
  outcome,
  stars,
  isBest,
  lang,
  voiceOn,
  onReplay,
  onHome,
}: ResultsScreenProps) {
  const playedRef = useRef(false)
  useEffect(() => {
    if (playedRef.current) return
    playedRef.current = true
    sfx.play('win')
    if (voiceOn) void tts.speak(PRAISE[stars][lang], lang)
    // 仅在进入结算屏时触发一次
  }, [])

  const attempts = outcome.hits + outcome.mistakes
  const accuracy =
    attempts > 0 ? Math.round((outcome.hits / attempts) * 100) : 100

  return (
    <div className={styles.screen}>
      <Celebration />
      <p className={styles.title}>{stars === 3 ? '太棒了！' : '完成啦！'}</p>
      <StarRating stars={stars} />
      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statValue}>
            {formatSeconds(outcome.elapsedMs)}
          </span>
          <span className={styles.statLabel}>用时</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{accuracy}%</span>
          <span className={styles.statLabel}>正确率</span>
        </div>
      </div>
      {isBest && <p className={styles.best}>🏆 新纪录！</p>}
      <div className={styles.actions}>
        <button
          type="button"
          className={`${styles.action} ${styles.primary}`}
          onClick={onReplay}
        >
          再玩一次
        </button>
        <button
          type="button"
          className={`${styles.action} ${styles.secondary}`}
          onClick={onHome}
        >
          回家
        </button>
      </div>
    </div>
  )
}
