import { useCallback, useEffect, useState } from 'react'
import { getLevel } from './content/sets'
import { isBetterRecord } from './game/records'
import { starsFor } from './game/scoring'
import { useRecords } from './hooks/useRecords'
import { useSettings } from './hooks/useSettings'
import { HomeScreen } from './screens/HomeScreen'
import { GameScreen, type RoundOutcome } from './screens/GameScreen'
import { ResultsScreen } from './screens/ResultsScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { sfx } from './services/sfx'
import { recordKey } from './services/storage'
import { tts } from './services/tts'
import type { RoundRecord, SpeechLang } from './types/game'

type Screen =
  | { name: 'home' }
  | { name: 'game'; setId: string; levelId: string }
  | {
      name: 'results'
      outcome: RoundOutcome
      stars: 1 | 2 | 3
      isBest: boolean
      lang: SpeechLang
      setId: string
      levelId: string
    }
  | { name: 'settings' }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' })
  const { settings, updateSettings } = useSettings()
  const { records, addRecord, clearAll } = useRecords()

  useEffect(() => {
    sfx.setMuted(!settings.sfxOn)
  }, [settings.sfxOn])

  const startGame = useCallback((setId: string, levelId: string) => {
    // 借用户手势解锁 iOS 语音合成
    void tts.unlock()
    setScreen({ name: 'game', setId, levelId })
  }, [])

  const handleFinish = useCallback(
    (outcome: RoundOutcome) => {
      const pair = getLevel(outcome.setId, outcome.levelId)
      if (!pair) {
        setScreen({ name: 'home' })
        return
      }
      const stars = starsFor({
        hits: outcome.hits,
        mistakes: outcome.mistakes,
        elapsedMs: outcome.elapsedMs,
        cellCount: pair.level.grid * pair.level.grid,
      })

      const record: RoundRecord = {
        setId: outcome.setId,
        levelId: outcome.levelId,
        stars,
        elapsedMs: outcome.elapsedMs,
        mistakes: outcome.mistakes,
        playedAt: Date.now(),
      }
      const isBest = isBetterRecord(records[recordKey(outcome.setId, outcome.levelId)], record)
      addRecord(record)

      setScreen({
        name: 'results',
        outcome,
        stars,
        isBest,
        lang: pair.set.lang,
        setId: outcome.setId,
        levelId: outcome.levelId,
      })
    },
    [records, addRecord],
  )

  if (screen.name === 'game') {
    const pair = getLevel(screen.setId, screen.levelId)
    if (pair) {
      return (
        <GameScreen
          set={pair.set}
          level={pair.level}
          voiceOn={settings.voiceOn}
          sfxOn={settings.sfxOn}
          onExit={() => setScreen({ name: 'home' })}
          onFinish={handleFinish}
        />
      )
    }
  }

  if (screen.name === 'results') {
    return (
      <ResultsScreen
        outcome={screen.outcome}
        stars={screen.stars}
        isBest={screen.isBest}
        lang={screen.lang}
        voiceOn={settings.voiceOn}
        onReplay={() => startGame(screen.setId, screen.levelId)}
        onHome={() => setScreen({ name: 'home' })}
      />
    )
  }

  if (screen.name === 'settings') {
    return (
      <SettingsScreen
        settings={settings}
        onUpdate={updateSettings}
        recordsCount={Object.keys(records).length}
        onClearRecords={clearAll}
        onBack={() => setScreen({ name: 'home' })}
      />
    )
  }

  return (
    <HomeScreen
      onStart={startGame}
      onOpenSettings={() => setScreen({ name: 'settings' })}
    />
  )
}
