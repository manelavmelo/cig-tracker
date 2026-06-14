import { useState, useCallback } from 'react'
import { type AppData, loadData, saveData, addEntry } from '../utils/storage'

export function useSmokingData() {
  const [data, setData] = useState<AppData>(() => loadData())

  const logSmoke = useCallback(() => {
    setData((prev) => {
      const next = addEntry(prev)
      saveData(next)
      return next
    })
  }, [])

  const setTarget = useCallback((target: number) => {
    setData((prev) => {
      const next = { ...prev, dailyTarget: target }
      saveData(next)
      return next
    })
  }, [])

  return { data, logSmoke, setTarget }
}
