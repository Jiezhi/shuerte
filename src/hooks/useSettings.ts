import { useCallback, useEffect, useState } from 'react'
import { loadSettings, saveSettings } from '../services/storage'
import type { GameSettings } from '../types/game'

export function useSettings() {
  const [settings, setSettings] = useState<GameSettings>(loadSettings)

  useEffect(() => {
    saveSettings(settings)
  }, [settings])

  const updateSettings = useCallback((patch: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }, [])

  return { settings, updateSettings }
}
