import { useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts'
import { type AppData, dayKey } from '../utils/storage'

interface Props {
  data: AppData
}

type View = 'daily' | 'weekly' | 'monthly'

function getDayLabel(dateStr: string): string {
  const [, , d] = dateStr.split('-')
  return d
}

function getWeekLabel(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00')
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()]
}

function buildDailyData(entries: AppData['entries'], target: number) {
  const counts: Record<string, number> = {}
  entries.forEach((e) => {
    const k = dayKey(e.timestamp)
    counts[k] = (counts[k] || 0) + 1
  })

  const today = new Date()
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (13 - i))
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    return { date: k, label: getDayLabel(k), count: counts[k] || 0, target }
  })
  return days
}

function buildWeeklyData(entries: AppData['entries'], target: number) {
  const counts: Record<string, number> = {}
  entries.forEach((e) => {
    const k = dayKey(e.timestamp)
    counts[k] = (counts[k] || 0) + 1
  })

  const today = new Date()
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (6 - i))
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    return { date: k, label: getWeekLabel(k), count: counts[k] || 0, target }
  })
  return days
}

function buildMonthlyData(entries: AppData['entries'], target: number) {
  const counts: Record<string, number> = {}
  entries.forEach((e) => {
    const k = dayKey(e.timestamp)
    counts[k] = (counts[k] || 0) + 1
  })

  const today = new Date()
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (29 - i))
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    return { date: k, label: getDayLabel(k), count: counts[k] || 0, target }
  })
  return days
}

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{ value: number }>
  label?: string
  target: number
}

function CustomTooltip({ active, payload, label, target }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null
  const val = payload[0].value
  return (
    <div className="chart-tooltip">
      <div className="tooltip-date">{label}</div>
      <div className="tooltip-count">{val} cigarettes</div>
      {target > 0 && (
        <div className="tooltip-diff" style={{ color: val > target ? '#f87171' : '#4ade80' }}>
          {val > target ? `+${val - target} over` : val === target ? 'at target' : `${target - val} under`}
        </div>
      )}
    </div>
  )
}

export default function Stats({ data }: Props) {
  const [view, setView] = useState<View>('weekly')

  const { dailyTarget } = data

  const chartData =
    view === 'daily'
      ? buildDailyData(data.entries, dailyTarget)
      : view === 'weekly'
      ? buildWeeklyData(data.entries, dailyTarget)
      : buildMonthlyData(data.entries, dailyTarget)

  const total = chartData.reduce((s, d) => s + d.count, 0)
  const avg = chartData.length > 0 ? total / chartData.length : 0
  const max = Math.max(...chartData.map((d) => d.count), dailyTarget)

  const tickInterval = view === 'monthly' ? 4 : view === 'daily' ? 1 : 0

  return (
    <div className="page">
      <h2 className="section-title">Stats</h2>

      <div className="view-tabs">
        {(['weekly', 'daily', 'monthly'] as View[]).map((v) => (
          <button
            key={v}
            className={`view-tab ${view === v ? 'active' : ''}`}
            onClick={() => setView(v)}
          >
            {v.charAt(0).toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2d2d4a" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              interval={tickInterval}
            />
            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              domain={[0, Math.max(max + 2, 5)]}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip target={dailyTarget} />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
            {dailyTarget > 0 && (
              <ReferenceLine y={dailyTarget} stroke="#facc15" strokeDasharray="4 4" label={{ value: 'target', fill: '#facc15', fontSize: 10, position: 'right' }} />
            )}
            <Bar
              dataKey="count"
              radius={[4, 4, 0, 0]}
              fill="#6366f1"
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="stats-summary">
        <div className="stat-box">
          <div className="stat-val">{total}</div>
          <div className="stat-key">Total ({view === 'weekly' ? '7d' : view === 'daily' ? '14d' : '30d'})</div>
        </div>
        <div className="stat-box">
          <div className="stat-val">{avg.toFixed(1)}</div>
          <div className="stat-key">Avg / day</div>
        </div>
        <div className="stat-box">
          <div className="stat-val" style={{ color: dailyTarget > 0 && avg > dailyTarget ? '#f87171' : '#4ade80' }}>
            {dailyTarget > 0 ? dailyTarget : '—'}
          </div>
          <div className="stat-key">Target</div>
        </div>
      </div>
    </div>
  )
}
