import type { GameSettings, RecordsMap, RoundRecord } from '../types/game'

const VERSION = 1
const SETTINGS_KEY = 'shuerte:settings'
const RECORDS_KEY = 'shuerte:records'

export const DEFAULT_SETTINGS: GameSettings = {
  voiceOn: true,
  sfxOn: true,
}

interface Versioned<T> {
  readonly version: number
  readonly data: T
}

let cachedStorage: Storage | null | undefined
const memoryStore = new Map<string, string>()

function getStorage(): Storage | null {
  if (cachedStorage !== undefined) return cachedStorage
  try {
    if (typeof window === 'undefined') {
      cachedStorage = null
      return null
    }
    const storage = window.localStorage
    const probe = '__shuerte_probe__'
    storage.setItem(probe, '1')
    storage.removeItem(probe)
    cachedStorage = storage
  } catch {
    // 私有模式等场景 localStorage 抛错，降级为内存存储
    cachedStorage = null
  }
  return cachedStorage
}

function loadRaw(key: string): string | null {
  const storage = getStorage()
  if (storage) return storage.getItem(key)
  return memoryStore.get(key) ?? null
}

function saveRaw(key: string, value: string): void {
  const storage = getStorage()
  if (storage) storage.setItem(key, value)
  else memoryStore.set(key, value)
}

function isValidSettings(data: unknown): data is GameSettings {
  return (
    typeof data === 'object' &&
    data !== null &&
    typeof (data as GameSettings).voiceOn === 'boolean' &&
    typeof (data as GameSettings).sfxOn === 'boolean'
  )
}

function isValidRecords(data: unknown): data is RecordsMap {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return false
  }
  return Object.values(data).every((record) => {
    const r = record as Partial<RoundRecord>
    return (
      typeof record === 'object' &&
      record !== null &&
      (r.stars === 1 || r.stars === 2 || r.stars === 3) &&
      typeof r.elapsedMs === 'number' &&
      typeof r.setId === 'string' &&
      typeof r.levelId === 'string'
    )
  })
}

function load<T>(
  key: string,
  fallback: T,
  validate: (data: unknown) => data is T,
): T {
  try {
    const raw = loadRaw(key)
    if (raw === null) return fallback
    const parsed: unknown = JSON.parse(raw)
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'version' in parsed &&
      'data' in parsed &&
      (parsed as Versioned<unknown>).version === VERSION
    ) {
      const data = (parsed as { data: unknown }).data
      if (validate(data)) return data
    }
    return fallback
  } catch {
    return fallback
  }
}

function save<T>(key: string, data: T): void {
  const payload: Versioned<T> = { version: VERSION, data }
  try {
    saveRaw(key, JSON.stringify(payload))
  } catch {
    // 存储失败不影响游戏进行
  }
}

export function recordKey(setId: string, levelId: string): string {
  return `${setId}:${levelId}`
}

export function loadSettings(): GameSettings {
  return load(SETTINGS_KEY, DEFAULT_SETTINGS, isValidSettings)
}

export function saveSettings(settings: GameSettings): void {
  save(SETTINGS_KEY, settings)
}

export function loadRecords(): RecordsMap {
  return load(RECORDS_KEY, {}, isValidRecords)
}

export function saveRecords(records: RecordsMap): void {
  save(RECORDS_KEY, records)
}
