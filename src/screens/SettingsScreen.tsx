import { useEffect, useState } from 'react'
import { tts } from '../services/tts'
import type { GameSettings } from '../types/game'
import styles from './SettingsScreen.module.css'

interface ToggleRowProps {
  readonly label: string
  readonly value: boolean
  readonly onToggle: () => void
}

function ToggleRow({ label, value, onToggle }: ToggleRowProps) {
  return (
    <div className={styles.row}>
      <span className={styles.rowLabel}>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-label={label}
        className={`${styles.switch} ${value ? styles.switchOn : ''}`}
        onClick={onToggle}
      >
        <span className={styles.knob} aria-hidden="true">
          <span className={styles.switchText}>{value ? '开' : '关'}</span>
        </span>
      </button>
    </div>
  )
}

interface SettingsScreenProps {
  readonly settings: GameSettings
  readonly onUpdate: (patch: Partial<GameSettings>) => void
  readonly recordsCount: number
  readonly onClearRecords: () => void
  readonly onBack: () => void
}

export function SettingsScreen({
  settings,
  onUpdate,
  recordsCount,
  onClearRecords,
  onBack,
}: SettingsScreenProps) {
  // 汉字语音提示依赖中文声源，以 zh-CN 声源是否可用为准
  const [voiceAvailable, setVoiceAvailable] = useState(() =>
    tts.hasVoiceFor('zh-CN'),
  )

  useEffect(() => {
    tts.init()
    return tts.onAvailabilityChange(() => {
      setVoiceAvailable(tts.hasVoiceFor('zh-CN'))
    })
  }, [])

  return (
    <div className={styles.screen}>
      <header className={styles.head}>
        <button
          type="button"
          className={styles.back}
          onClick={onBack}
          aria-label="返回"
        >
          ←
        </button>
        <h1 className={styles.headTitle}>家长设置</h1>
        <span className={styles.headSpacer} aria-hidden="true" />
      </header>

      <div className={styles.card}>
        <ToggleRow
          label="语音提示"
          value={settings.voiceOn}
          onToggle={() => onUpdate({ voiceOn: !settings.voiceOn })}
        />
        <ToggleRow
          label="音效"
          value={settings.sfxOn}
          onToggle={() => onUpdate({ sfxOn: !settings.sfxOn })}
        />
      </div>

      {!voiceAvailable && (
        <p className={styles.warn} role="status">
          ⚠️ 未检测到中文语音。汉字语音提示将不可用，游戏仍可正常进行（目标会以大字显示）。
          如需语音，请在系统设置中安装中文语音包后刷新页面。
        </p>
      )}

      <div className={styles.card}>
        <p className={styles.recordsInfo}>
          已保存 {recordsCount} 项最佳纪录
        </p>
        <button type="button" className={styles.danger} onClick={onClearRecords}>
          清除所有纪录
        </button>
      </div>
    </div>
  )
}
