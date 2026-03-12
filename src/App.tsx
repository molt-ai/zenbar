import { useState } from 'react'

interface Card {
  id: string
  name: string
  number: string
  color: string
  textColor: string
}

const PRESET_CARDS: Card[] = [
  { id: '1', name: 'Ponta', number: '1234567890123', color: '#E60012', textColor: '#fff' },
  { id: '2', name: 'dポイント', number: '9876543210987', color: '#E4007F', textColor: '#fff' },
  { id: '3', name: '楽天ポイント', number: '5555444433332', color: '#BF0000', textColor: '#fff' },
  { id: '4', name: 'Tポイント', number: '1111222233334', color: '#FFD700', textColor: '#333' },
  { id: '5', name: 'Vポイント', number: '9999888877776', color: '#003087', textColor: '#fff' },
]

// Generate a deterministic barcode pattern from a string
function getBarcodePattern(seed: string): number[] {
  const bars: number[] = []
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i)
    hash |= 0
  }
  // Generate ~60 bars
  for (let i = 0; i < 60; i++) {
    const w = ((Math.abs(hash ^ (i * 2654435761)) % 3) + 1)
    bars.push(w)
    hash = ((hash << 3) - hash + i) | 0
  }
  return bars
}

function Barcode({ number, scale = 1 }: { number: string; scale?: number }) {
  const pattern = getBarcodePattern(number)
  return (
    <div className="flex items-stretch" style={{ height: scale === 1 ? 60 : 140 }}>
      {pattern.map((w, i) => (
        <div
          key={i}
          style={{
            width: w * (scale === 1 ? 2 : 3) + 'px',
            backgroundColor: i % 2 === 0 ? '#000' : '#fff',
            flexShrink: 0,
          }}
        />
      ))}
    </div>
  )
}

function CardItem({ card, onClick }: { card: Card; onClick: () => void }) {
  return (
    <div
      className="rounded-2xl p-4 cursor-pointer shadow-md active:scale-95 transition-transform"
      style={{ backgroundColor: card.color, color: card.textColor }}
      onClick={onClick}
    >
      <div className="font-bold text-lg mb-3">{card.name}</div>
      <div className="bg-white rounded-lg p-2 flex justify-center mb-2">
        <Barcode number={card.number} scale={1} />
      </div>
      <div className="text-xs opacity-80 text-center font-mono tracking-widest">{card.number}</div>
    </div>
  )
}

function FullscreenView({ card, onClose }: { card: Card; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{ backgroundColor: card.color }}
      onClick={onClose}
    >
      <div className="text-white font-bold text-2xl mb-8">{card.name}</div>
      <div className="bg-white rounded-2xl p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <Barcode number={card.number} scale={2} />
        <div className="text-center mt-3 font-mono text-sm text-gray-600 tracking-widest">{card.number}</div>
      </div>
      <div className="mt-10 text-white opacity-70 text-sm">タップして閉じる</div>
    </div>
  )
}

function AddCardModal({ onAdd, onClose }: { onAdd: (card: Card) => void; onClose: () => void }) {
  const [name, setName] = useState('')
  const [number, setNumber] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !number.trim()) return
    onAdd({
      id: Date.now().toString(),
      name: name.trim(),
      number: number.trim(),
      color: '#6366f1',
      textColor: '#fff',
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white w-full max-w-md rounded-t-3xl p-6 pb-10 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="text-xl font-bold text-gray-800 mb-6">カードを追加</div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-500 mb-1">ブランド名</label>
            <input
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              placeholder="例: nanacoカード"
              value={name}
              onChange={e => setName(e.target.value)}
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm text-gray-500 mb-1">カード番号</label>
            <input
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-300"
              placeholder="例: 1234567890123"
              value={number}
              onChange={e => setNumber(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="w-full bg-indigo-500 text-white py-3 rounded-xl font-bold text-lg mt-2 hover:bg-indigo-600 active:bg-indigo-700 transition-colors"
          >
            追加する
          </button>
        </form>
      </div>
    </div>
  )
}

export default function App() {
  const [cards, setCards] = useState<Card[]>(PRESET_CARDS)
  const [selected, setSelected] = useState<Card | null>(null)
  const [showAdd, setShowAdd] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto px-4 pt-12 pb-24">
        <h1 className="text-3xl font-bold text-gray-800 mb-1">ZenBar</h1>
        <p className="text-gray-400 text-sm mb-8">ポイントカード管理</p>
        <div className="space-y-4">
          {cards.map(card => (
            <CardItem key={card.id} card={card} onClick={() => setSelected(card)} />
          ))}
        </div>
      </div>

      {/* FAB */}
      <button
        className="fixed bottom-8 right-6 w-14 h-14 bg-indigo-500 text-white rounded-full shadow-lg text-3xl flex items-center justify-center hover:bg-indigo-600 active:scale-95 transition-all"
        onClick={() => setShowAdd(true)}
      >
        +
      </button>

      {selected && <FullscreenView card={selected} onClose={() => setSelected(null)} />}
      {showAdd && <AddCardModal onAdd={card => setCards(prev => [...prev, card])} onClose={() => setShowAdd(false)} />}
    </div>
  )
}
