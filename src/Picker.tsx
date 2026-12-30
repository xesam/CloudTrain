import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './picker.css'

const pageSize = 4

type PickerProps<T> = {
  items: T[]
  selected?: T
  label: string
  name: (item: T) => string
  pick: (item: T) => void
  render: (item: T) => ReactNode
  dragPreview?: (item: T) => ReactNode
}

export function Picker<T>({ items, selected, label, name, pick, render, dragPreview }: PickerProps<T>) {
  const pages = Math.ceil(items.length / pageSize)
  const [page, setPage] = useState(() =>
    selected === undefined ? 0 : Math.floor(items.indexOf(selected) / pageSize),
  )
  const start = page * pageSize
  const gesture = useRef<{
    item?: T
    id: number
    x: number
    y: number
    axis?: 'x' | 'y'
  } | null>(null)
  const [ghost, moveGhost] = useState<{ item: T; x: number; y: number } | null>(null)

  function turn(delta: number) {
    if (gesture.current) return
    setPage((n) => (n + delta + pages) % pages)
  }

  function down(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || gesture.current) return
    const card = (e.target as Element).closest('button')
    const item = card ? items[Number(card.dataset.index)] : undefined
    gesture.current = { item, id: e.pointerId, x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function move(e: PointerEvent) {
    const p = gesture.current
    if (p?.id !== e.pointerId) return
    const dx = e.clientX - p.x, dy = e.clientY - p.y
    // Lock the gesture early. A swipe that curves upwards must never add a wagon.
    if (Math.hypot(dx, dy) > 12) p.axis ??= Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
    if (p.axis === 'y' && dragPreview && p.item !== undefined)
      moveGhost({ item: p.item, x: e.clientX, y: e.clientY })
  }

  function release(e: PointerEvent) {
    const p = gesture.current
    if (p?.id !== e.pointerId) return
    if (e.type === 'pointerup') move(e)
    gesture.current = null
    moveGhost(null)
    if (e.type !== 'pointerup') return
    const dx = e.clientX - p.x
    if (p.axis === 'x' && Math.abs(dx) >= 32) turn(dx < 0 ? 1 : -1)
    else if (p.item !== undefined && (!p.axis || (p.axis === 'y' && dragPreview && e.clientY < p.y - 16)))
      pick(p.item)
  }

  return (
    <div className="picker" role="group" aria-label={label}>
      {pages > 1 && (
        <button className="page-arrow" aria-label="上一页" onClick={() => turn(-1)}>
          <ChevronLeft />
        </button>
      )}
      <div
        className="cards"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
      >
        {items.slice(start, start + pageSize).map((item, i) => (
          <button
            key={name(item)}
            data-index={start + i}
            aria-label={name(item)}
            aria-pressed={selected === undefined ? undefined : item === selected}
            onClick={(e) => {
              if (!e.detail) pick(item)
            }}
          >
            {render(item)}
          </button>
        ))}
      </div>
      {pages > 1 && (
        <>
          <button className="page-arrow" aria-label="下一页" onClick={() => turn(1)}>
            <ChevronRight />
          </button>
          <div className="page-marker" role="status" aria-label={`第${page + 1}页，共${pages}页`}>
            {pages <= 7
              ? Array.from({ length: pages }, (_, i) => <i key={i} aria-current={i === page} />)
              : `${page + 1} / ${pages}`}
          </div>
        </>
      )}
      {ghost && dragPreview && (
        <div className="held-load" style={{ left: ghost.x, top: ghost.y }}>
          {dragPreview(ghost.item)}
        </div>
      )}
    </div>
  )
}
