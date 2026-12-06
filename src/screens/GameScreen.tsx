import { useEffect, useRef, useState } from 'react'
import { GridBoard } from '../components/Grid/GridBoard'
import { PromptBar } from '../components/PromptBar'
import { elapsedOf } from '../game/stateMachine'
import { useGame } from '../game/useGame'
import type { ContentSet, LevelDef } from '../types/game'
import styles from './GameScreen.module.css'

export interface RoundOutcome {
  readonly setId: string
  readonly levelId: string
  readonly hits: number
  readonly mistakes: number
  readonly elapsedMs: number
}

interface GameScreenProps {
  readonly set: ContentSet
  readonly level: LevelDef
  readonly voiceOn: boolean
  readonly sfxOn: boolean
  readonly onExit: () => void
  readonly onFinish: (outcome: RoundOutcome) => void
}

export function GameScreen({
  set,
  level,
  voiceOn,
  sfxOn,
  onExit,
  onFinish,
}: GameScreenProps) {
  const { state, target, tap, speakItem } = useGame(
    { set, level },
    { voiceOn, sfxOn },
  )

  const [wrong, setWrong] = useState<{ id: string; at: number } | null>(null)
  useEffect(() => {
    const lastError = state.lastError
    if (!lastError) return
    setWrong({ id: lastError.cellId, at: lastError.at })
    const timer = setTimeout(() => setWrong(null), 500)
    return () => clearTimeout(timer)
  }, [state.lastError])

  const reportedRef = useRef(false)
  useEffect(() => {
    if (state.status !== 'finished' || reportedRef.current) return
    const elapsed = elapsedOf(state)
    if (elapsed === null) return
    reportedRef.current = true
    onFinish({
      setId: set.id,
      levelId: level.id,
      hits: state.hits,
      mistakes: state.mistakes,
      elapsedMs: elapsed,
    })
  }, [state, onFinish, set, level])

  // 二次确认退出，防止幼儿误触丢失进度
  const [exitArmed, setExitArmed] = useState(false)
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current)
    },
    [],
  )

  const handleExit = () => {
    if (exitArmed) {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current)
      onExit()
      return
    }
    setExitArmed(true)
    exitTimerRef.current = setTimeout(() => setExitArmed(false), 2000)
  }

  const replay = () => {
    if (target) speakItem(target.item)
  }

  return (
    <div className={styles.screen}>
      <header className={styles.top}>
        <button
          type="button"
          className={styles.exit}
          onClick={handleExit}
          aria-label={exitArmed ? '再按一次退出游戏' : '退出游戏'}
        >
          {exitArmed ? '再按一次' : '🏠'}
        </button>
        <span className={styles.progress}>
          {state.hits} / {state.targetOrder.length}
        </span>
      </header>
      <PromptBar mode={set.mode} target={target} onReplay={replay} />
      <GridBoard
        cells={state.cells}
        grid={level.grid}
        wrongCellId={wrong?.id ?? null}
        colorVar={set.colorVar}
        onTap={tap}
      />
    </div>
  )
}
