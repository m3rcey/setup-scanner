import { useState } from 'react'

interface Setup {
  id: string
  ticker: string
  type: 'breakout' | 'ep' | 'parabolic' | 'momentum' | 'mean-reversion'
  stage: 'watching' | 'triggered' | 'entered' | 'exited'
  entryPrice: number
  stopLoss: number
  target: number
  notes: string
  createdAt: Date
}

const setupTypes = [
  { id: 'breakout', label: 'Breakout', icon: '📈', color: 'blue' },
  { id: 'ep', label: 'EP', icon: '⚡', color: 'yellow' },
  { id: 'parabolic', label: 'Parabolic', icon: '🚀', color: 'purple' },
  { id: 'momentum', label: 'Momentum', icon: '💨', color: 'green' },
  { id: 'mean-reversion', label: 'Reversion', icon: '↩️', color: 'orange' },
]

const stages = [
  { id: 'watching', label: 'Watching', color: 'zinc' },
  { id: 'triggered', label: 'Triggered', color: 'yellow' },
  { id: 'entered', label: 'In Position', color: 'green' },
  { id: 'exited', label: 'Exited', color: 'red' },
]

function App() {
  const [setups, setSetups] = useState<Setup[]>([])
  const [ticker, setTicker] = useState('')
  const [type, setType] = useState<Setup['type']>('breakout')
  const [entryPrice, setEntryPrice] = useState('')
  const [stopLoss, setStopLoss] = useState('')
  const [target, setTarget] = useState('')
  const [notes, setNotes] = useState('')
  const [showForm, setShowForm] = useState(false)

  const addSetup = () => {
    if (!ticker.trim()) return
    
    const newSetup: Setup = {
      id: Date.now().toString(),
      ticker: ticker.toUpperCase().trim(),
      type,
      stage: 'watching',
      entryPrice: parseFloat(entryPrice) || 0,
      stopLoss: parseFloat(stopLoss) || 0,
      target: parseFloat(target) || 0,
      notes,
      createdAt: new Date(),
    }
    
    setSetups([newSetup, ...setups])
    resetForm()
  }

  const resetForm = () => {
    setTicker('')
    setType('breakout')
    setEntryPrice('')
    setStopLoss('')
    setTarget('')
    setNotes('')
    setShowForm(false)
  }

  const updateStage = (id: string, stage: Setup['stage']) => {
    setSetups(setups.map(s => s.id === id ? { ...s, stage } : s))
  }

  const deleteSetup = (id: string) => {
    setSetups(setups.filter(s => s.id !== id))
  }

  const calculateR = (setup: Setup) => {
    if (!setup.entryPrice || !setup.stopLoss || setup.stage === 'watching') return '-'
    const risk = Math.abs(setup.entryPrice - setup.stopLoss)
    if (setup.target && setup.target > 0) {
      const reward = Math.abs(setup.target - setup.entryPrice)
      const rr = reward / risk
      return `${rr.toFixed(1)}R`
    }
    return `${risk.toFixed(2)} risk`
  }

  const watchingCount = setups.filter(s => s.stage === 'watching').length
  const triggeredCount = setups.filter(s => s.stage === 'triggered').length
  const enteredCount = setups.filter(s => s.stage === 'entered').length

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 pb-24">
      <div className="max-w-sm sm:max-w-md mx-auto">
        {/* Header */}
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-purple-400">Setup Scanner</h1>
          <p className="text-zinc-500 text-sm">Qullamaggie trade tracking</p>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          <div className="bg-zinc-900 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-zinc-400">{watchingCount}</p>
            <p className="text-xs text-zinc-500">Watching</p>
          </div>
          <div className="bg-zinc-900 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-yellow-400">{triggeredCount}</p>
            <p className="text-xs text-zinc-500">Triggered</p>
          </div>
          <div className="bg-zinc-900 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-green-400">{enteredCount}</p>
            <p className="text-xs text-zinc-500">In Position</p>
          </div>
        </div>

        {/* Add Button */}
        {!showForm ? (
          <button
            onClick={() => setShowForm(true)}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl mb-6 transition-colors"
          >
            + Add Setup
          </button>
        ) : (
          <div className="bg-zinc-900 rounded-xl p-4 mb-6 border border-zinc-800">
            <h3 className="text-sm font-semibold text-zinc-300 mb-3">New Setup</h3>
            
            <input
              type="text"
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
              placeholder="Ticker (e.g. NVDA)"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 mb-3 focus:outline-none focus:border-purple-500 uppercase"
            />

            {/* Setup Type */}
            <div className="mb-3">
              <label className="block text-xs text-zinc-500 mb-2">Setup Type</label>
              <div className="flex flex-wrap gap-2">
                {setupTypes.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setType(st.id as Setup['type'])}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                      type === st.id
                        ? 'bg-purple-600 text-white'
                        : 'bg-zinc-950 text-zinc-400 hover:bg-zinc-800'
                    }`}
                  >
                    {st.icon} {st.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3">
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Entry</label>
                <input
                  type="number"
                  step="0.01"
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(e.target.value)}
                  placeholder="150.00"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-2 text-sm focus:outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Stop</label>
                <input
                  type="number"
                  step="0.01"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(e.target.value)}
                  placeholder="145.00"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-2 text-sm focus:outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Target</label>
                <input
                  type="number"
                  step="0.01"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder="165.00"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-2 text-sm focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes (key levels, volume, catalysts...)"
              rows={2}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 mb-3 text-sm focus:outline-none focus:border-purple-500 resize-none"
            />

            <div className="flex gap-2">
              <button
                onClick={addSetup}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 rounded-lg transition-colors"
              >
                Add
              </button>
              <button
                onClick={resetForm}
                className="px-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Setup List */}
        {setups.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-zinc-500 mb-2">No setups yet</p>
            <p className="text-zinc-600 text-sm">Add your first Qullamaggie setup to track</p>
          </div>
        ) : (
          <div className="space-y-3">
            {setups.map((setup) => (
              <div
                key={setup.id}
                className="bg-zinc-900 rounded-xl p-4 border border-zinc-800"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span className="text-xl font-bold text-white">{setup.ticker}</span>
                    <span className="ml-2 text-sm text-zinc-400">
                      {setupTypes.find(t => t.id === setup.type)?.icon}{' '}
                      {setupTypes.find(t => t.id === setup.type)?.label}
                    </span>
                  </div>
                  <button
                    onClick={() => deleteSetup(setup.id)}
                    className="text-zinc-600 hover:text-red-400 text-sm"
                  >
                    ✕
                  </button>
                </div>

                {setup.notes && (
                  <p className="text-xs text-zinc-400 mb-3">{setup.notes}</p>
                )}

                {(setup.entryPrice > 0 || setup.stopLoss > 0) && (
                  <div className="flex gap-4 text-xs mb-3">
                    {setup.entryPrice > 0 && (
                      <span className="text-zinc-500">Entry: <span className="text-zinc-300">${setup.entryPrice}</span></span>
                    )}
                    {setup.stopLoss > 0 && (
                      <span className="text-zinc-500">Stop: <span className="text-red-400">${setup.stopLoss}</span></span>
                    )}
                    {setup.target > 0 && (
                      <span className="text-zinc-500">Target: <span className="text-green-400">${setup.target}</span></span>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  {/* Stage Selector */}
                  <div className="flex gap-1">
                    {stages.map((stage) => (
                      <button
                        key={stage.id}
                        onClick={() => updateStage(setup.id, stage.id as Setup['stage'])}
                        className={`px-2 py-1 rounded text-xs transition-colors ${
                          setup.stage === stage.id
                            ? stage.color === 'zinc' ? 'bg-zinc-700 text-white' 
                              : stage.color === 'yellow' ? 'bg-yellow-600 text-white'
                                : stage.color === 'green' ? 'bg-green-600 text-white'
                                  : 'bg-red-600 text-white'
                            : 'bg-zinc-950 text-zinc-500 hover:bg-zinc-800'
                        }`}
                      >
                        {stage.label}
                      </button>
                    ))}
                  </div>

                  {/* R Calculation */}
                  <span className={`text-sm font-semibold ${
                    calculateR(setup).includes('R') && parseFloat(calculateR(setup)) >= 2 
                      ? 'text-green-400' 
                      : calculateR(setup) === '-' ? 'text-zinc-600' : 'text-yellow-400'
                  }`}>
                    {calculateR(setup)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tips */}
        <div className="mt-8 text-xs text-zinc-600">
          <p className="mb-1">💡 Qullamaggie tips:</p>
          <p>• Only trade 3-5 star setups</p>
          <p>• Minimum 2R target required</p>
          <p>• EP = Entry Point at VWAP/EMA</p>
        </div>
      </div>
    </div>
  )
}

export default App
