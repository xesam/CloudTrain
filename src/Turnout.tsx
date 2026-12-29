import { useRef, useState, type PointerEvent } from 'react'
import type { Controls } from './drive'
import type { Route } from './junction'
import './turnout.css'

function Destination({ route }: { route: Route }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 80 80">
      {route === 'mountain' ? (
        <>
          <rect width="80" height="80" fill="#80d5ff" />
          <circle cx="55" cy="24" r="12" fill="#fff5a9" />
          <path
            d="M-7 67L36 10L51 35L60 27L92 68Z"
            fill="#6171bf"
            stroke="#452f54"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M36 13L16 40L28 35L34 42L41 32L50 37Z M60 30L49 44L60 40L66 46L72 44Z" fill="#fffdf0" />
          <path d="M35 41L28 57L4 60L18 42L27 37Z" fill="#b7efff" />
          <path d="M0 59Q20 53 40 61T80 54V80H0Z" fill="#fffdf0" />
          <path
            d="M16 60L25 43L34 60H30L37 68H13L20 60Z M47 56L55 42L63 56H60L66 63H44L50 56Z"
            fill="#177470"
            stroke="#244763"
            strokeWidth="2"
          />
        </>
      ) : (
        <>
          <rect width="80" height="80" fill="#ffbb66" />
          <circle cx="49" cy="33" r="18" fill="#fff5b3" />
          <path d="M0 43H80V80H0Z" fill="#138bb8" />
          <path
            d="M0 55Q10 46 20 54T40 54T60 54T80 54M6 67Q16 59 26 66T46 66T66 66"
            fill="none"
            stroke="#97f5ff"
            strokeWidth="5"
          />
          <path d="M10 48H63L52 60H23Z" fill="#ee4031" stroke="#50213a" strokeWidth="3" />
          <path
            d="M38 14L17 43H38Z M43 21V43H62Z"
            fill="#fffce1"
            stroke="#50213a"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M40 10V21L56 15Z" fill="#dd3634" />
        </>
      )}
    </svg>
  )
}

export function Turnout({ state, index }: { state: Controls; index: number }) {
  const [route, set] = useState(state.points.choice)
  const grip = useRef<{ id: number; x: number; dragged: boolean } | null>(null)
  function choose(next: Route) {
    if (state.paused || !state.points.choose(index, next)) return
    state.sound.enable()
    state.sound.couple()
    set(next)
  }
  function toggle() {
    choose(route === 'sea' ? 'mountain' : 'sea')
  }
  function slide(e: PointerEvent) {
    const p = grip.current
    if (!p || p.id !== e.pointerId) return
    const dx = e.clientX - p.x
    if (Math.abs(dx) < 10 && !p.dragged) return
    p.dragged = true
    const b = e.currentTarget.getBoundingClientRect()
    const offset = e.clientX - (b.left + b.width / 2)
    if (Math.abs(offset) > 4) choose(offset < 0 ? 'mountain' : 'sea')
  }
  function release(e: PointerEvent) {
    const p = grip.current
    if (!p || p.id !== e.pointerId) return
    if (e.type === 'pointerup') {
      slide(e)
      if (!p.dragged) toggle()
    }
    grip.current = null
  }
  function button(to: Route, label: string) {
    return (
      <button className="place" aria-label={label} aria-pressed={route === to} onClick={() => choose(to)}>
        <Destination route={to} />
      </button>
    )
  }
  return (
    <div
      role="group"
      aria-label="前方岔路口"
      className="turnout"
      data-route={route}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') choose('mountain')
        if (e.key === 'ArrowRight') choose('sea')
      }}
    >
      {button('mountain', '去雪山')}
      <button
        className="points-lever"
        aria-label="扳动道岔"
        onPointerDown={(e) => {
          if (e.button !== 0 || grip.current) return
          e.currentTarget.setPointerCapture(e.pointerId)
          grip.current = { id: e.pointerId, x: e.clientX, dragged: false }
        }}
        onPointerMove={slide}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onClick={(e) => {
          if (!e.detail) toggle()
        }}
      >
        <span className="arm" />
      </button>
      {button('sea', '去大海')}
    </div>
  )
}
