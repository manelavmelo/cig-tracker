import { useState } from 'react'
import { type AppData } from '../utils/storage'

interface Props {
  data: AppData
  setTarget: (n: number) => void
}

export default function Settings({ data, setTarget }: Props) {
  const [input, setInput] = useState(String(data.dailyTarget))
  const [saved, setSaved] = useState(false)

  function handleSave() {
    const val = parseInt(input, 10)
    if (!isNaN(val) && val >= 0) {
      setTarget(val)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
  }

  return (
    <div className="page">
      <h2 className="section-title">Settings</h2>

      <div className="settings-card">
        <label className="settings-label">Daily cigarette target</label>
        <p className="settings-hint">Set to 0 to track without a target.</p>
        <div className="settings-row">
          <input
            className="settings-input"
            type="number"
            min="0"
            max="100"
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              setSaved(false)
            }}
          />
          <button className="btn-save" onClick={handleSave}>
            Save
          </button>
        </div>
        {saved && <p className="settings-saved">Saved ✓</p>}
      </div>

      <div className="settings-card">
        <label className="settings-label">Data</label>
        <p className="settings-hint">
          {data.entries.length} total entries stored in your browser's local storage.
        </p>
      </div>
    </div>
  )
}
