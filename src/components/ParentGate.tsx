import { useCallback, useEffect, useRef, useState } from 'react'
import styles from './ParentGate.module.css'

/** 长按时长（毫秒），足够长以防孩子误触 */
const HOLD_MS = 3000
const TICK_MS = 50
/** r=16 的圆周长 */
const CIRCUMFERENCE = 2 * Math.PI * 16

interface ParentGateProps {
  readonly onUnlock: () => void
  readonly label?: string
}

export function ParentGate({ onUnlock, label = '家长入口' }: ParentGateProps) {
  const [progress, setProgress] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    setProgress(0)
  }, [])

  useEffect(() => stop, [stop])

  const start = useCallback(() => {
    stop()
    const startedAt = Date.now()
    timerRef.current = setInterval(() => {
      const pct = Math.min(100, ((Date.now() - startedAt) / HOLD_MS) * 100)
      setProgress(pct)
      if (pct >= 100) {
        stop()
        onUnlock()
      }
    }, TICK_MS)
  }, [onUnlock, stop])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      start()
    }
  }

  const handleKeyUp = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') stop()
  }

  return (
    <button
      type="button"
      className={styles.gate}
      aria-label={label}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onContextMenu={(e) => e.preventDefault()}
    >
      <svg className={styles.ring} viewBox="0 0 36 36" aria-hidden="true">
        <circle className={styles.track} cx="18" cy="18" r="16" />
        <circle
          className={styles.fill}
          cx="18"
          cy="18"
          r="16"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - progress / 100)}
        />
      </svg>
      <span className={styles.icon}>🔒</span>
    </button>
  )
}
