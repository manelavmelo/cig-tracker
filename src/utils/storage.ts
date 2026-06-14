export interface SmokingEntry {
  id: string
  timestamp: number
}

export interface AppData {
  entries: SmokingEntry[]
  dailyTarget: number
}

const KEY = 'cig-tracker-data'

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { entries: [], dailyTarget: 10 }
    return JSON.parse(raw)
  } catch {
    return { entries: [], dailyTarget: 10 }
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(KEY, JSON.stringify(data))
}

export function addEntry(data: AppData): AppData {
  const entry: SmokingEntry = {
    id: `${Date.now()}-${Math.random()}`,
    timestamp: Date.now(),
  }
  return { ...data, entries: [...data.entries, entry] }
}

export function dayKey(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function todayKey(): string {
  return dayKey(Date.now())
}

export function countForDay(entries: SmokingEntry[], key: string): number {
  return entries.filter((e) => dayKey(e.timestamp) === key).length
}

export function countToday(entries: SmokingEntry[]): number {
  return countForDay(entries, todayKey())
}

export function getHoursSinceMidnight(): number {
  const now = new Date()
  return now.getHours() + now.getMinutes() / 60
}
