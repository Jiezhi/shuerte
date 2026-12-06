import { useCallback, useEffect, useState } from 'react'
import { isBetterRecord } from '../game/records'
import { loadRecords, recordKey, saveRecords } from '../services/storage'
import type { RecordsMap, RoundRecord } from '../types/game'

export function useRecords() {
  const [records, setRecords] = useState<RecordsMap>(loadRecords)

  useEffect(() => {
    saveRecords(records)
  }, [records])

  const addRecord = useCallback((record: RoundRecord) => {
    setRecords((prev) => {
      const key = recordKey(record.setId, record.levelId)
      if (!isBetterRecord(prev[key], record)) return prev
      return { ...prev, [key]: record }
    })
  }, [])

  const clearAll = useCallback(() => {
    setRecords({})
  }, [])

  return { records, addRecord, clearAll }
}
