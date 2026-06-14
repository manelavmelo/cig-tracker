import { useState } from 'react'
import { countToday, getHoursSinceMidnight } from '../utils/storage'
import { type AppData } from '../utils/storage'

interface Props {
  data: AppData
  logSmoke: () => void
}

export default function Home({ data, logSmoke }: Props) {
  const [showConfirm, setShowConfirm] = useState(false)
  const [lastAction, setLastAction] = useState<'logged' | 'regret' | null>(null)

  const todayCount = countToday(data.entries)
  const { dailyTarget } = data

  const hoursElapsed = getHoursSinceMidnight()
  const expectedByNow = dailyTarget > 0 ? (dailyTarget / 24) * hoursElapsed : 0
  const pace = dailyTarget > 0 ? todayCount / Math.max(expectedByNow, 0.01) : 0
  const projectedEod = hoursElapsed > 0 ? (todayCount / hoursElapsed) * 24 : 0

  function handleSmokeNow() {
    logSmoke()
    setLastAction('logged')
    setShowConfirm(false)
    setTimeout(() => setLastAction(null), 2000)
  }

  function handleWantToSmoke() {
    setShowConfirm(true)
    setLastAction(null)
  }

  function handleConfirm() {
    logSmoke()
    setLastAction('logged')
    setShowConfirm(false)
    setTimeout(() => setLastAction(null), 2000)
  }

  function handleRegret() {
    setLastAction('regret')
    setShowConfirm(false)
    setTimeout(() => setLastAction(null), 2500)
  }

  const paceLabel =
    pace < 0.8 ? 'Under pace — great job!' : pace < 1.1 ? 'On track' : pace < 1.5 ? 'Slightly over pace' : 'Over pace'
  const paceColor = pace < 0.8 ? '#4ade80' : pace < 1.1 ? '#facc15' : pace < 1.5 ? '#fb923c' : '#f87171'

  const remaining = Math.max(0, dailyTarget - todayCount)
  const overBy = Math.max(0, todayCount - dailyTarget)

  return (
    <div className="page">
      <div className="today-card">
        <div className="today-label">Today</div>
        <div className="today-count">{todayCount}</div>
        <div className="today-sub">
          {dailyTarget > 0 ? (
            overBy > 0 ? (
              <span style={{ color: '#f87171' }}>
                {overBy} over target ({dailyTarget})
              </span>
            ) : (
              <span style={{ color: '#94a3b8' }}>
                {remaining} left of {dailyTarget} target
              </span>
            )
          ) : (
            <span style={{ color: '#94a3b8' }}>No target set</span>
          )}
        </div>
      </div>

      {lastAction === 'logged' && (
        <div className="toast toast-logged">Logged ✓</div>
      )}
      {lastAction === 'regret' && (
        <div className="toast toast-regret">Stay strong! 💪</div>
      )}

      {!showConfirm ? (
        <div className="btn-group">
          <button className="btn-primary" onClick={handleSmokeNow}>
            🚬 Smoking now
          </button>
          <button className="btn-secondary" onClick={handleWantToSmoke}>
            💭 I want to smoke
          </button>
        </div>
      ) : (
        <div className="confirm-panel">
          <h3 className="confirm-title">Current pace</h3>
          <div className="pace-stats">
            <div className="pace-row">
              <span>Smoked today</span>
              <strong>{todayCount}</strong>
            </div>
            <div className="pace-row">
              <span>Expected by now</span>
              <strong>{expectedByNow.toFixed(1)}</strong>
            </div>
            <div className="pace-row">
              <span>Projected end-of-day</span>
              <strong style={{ color: projectedEod > dailyTarget ? '#f87171' : '#4ade80' }}>
                {projectedEod.toFixed(1)}
              </strong>
            </div>
            <div className="pace-row">
              <span>Status</span>
              <strong style={{ color: paceColor }}>{paceLabel}</strong>
            </div>
          </div>
          <div className="confirm-btns">
            <button className="btn-confirm" onClick={handleConfirm}>
              Yes, log it
            </button>
            <button className="btn-regret" onClick={handleRegret}>
              I regret it — cancel
            </button>
          </div>
        </div>
      )}

      {data.entries.length > 0 && (() => {
        const last = data.entries[data.entries.length - 1]
        const diffMs = Date.now() - last.timestamp
        const diffMin = Math.floor(diffMs / 60000)
        const diffHr = Math.floor(diffMin / 60)
        const label =
          diffMin < 1 ? 'just now' : diffMin < 60 ? `${diffMin}m ago` : `${diffHr}h ${diffMin % 60}m ago`
        return (
          <div className="last-smoke">
            Last smoked: <span>{label}</span>
          </div>
        )
      })()}
    </div>
  )
}
