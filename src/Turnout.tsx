import { useRef, useReducer, type PointerEvent } from 'react'
import { Ticket } from './Stations'
import type { Controls } from './drive'
import './turnout.css'

function NileSign() {
  return (
    <svg aria-hidden="true" viewBox="0 0 80 80">
      <rect width="80" height="80" fill="#ffb688" />
      <circle cx="57" cy="21" r="13" fill="#fff8b0" />
      <path fill="#ffd361" d="M-7 53L30 12L70 53Z" />
      <path fill="#b75035" d="M30 12L70 53H21Z" />
      <path fill="#279fa8" d="M0 50H80V80H0Z" />
      <path fill="#fffed6" stroke="#693549" strokeWidth="2" d="M64 24L29 56H66Q72 43 64 24Z" />
      <path fill="#912e33" d="M18 58H72L62 67H31Z" />
      <path stroke="#fff1a9" strokeWidth="3" d="M26 71H54M5 62H16" />
    </svg>
  )
}
function FujiSign() {
  return (
    <svg aria-hidden="true" viewBox="0 0 80 80">
      <rect width="80" height="80" fill="#ffbc99" />
      <circle cx="59" cy="22" r="11" fill="#fff9bd" />
      <path d="M0 44 Q22 36 34 14H46Q59 36 80 44V80H0Z" fill="#60549a" />
      <path d="M34 14H46L56 29L44 25L39 31L35 25L25 29Z" fill="#fff9e8" />
      <path d="M0 43H80V80H0Z" fill="#5cc8ce" />
      <path d="M11 46H69L46 67H34Z" fill="#655fa0" />
      <path d="M29 60L42 57L52 61L46 67H34Z" fill="white" />
      <path d="M9 52H33M46 56H70" stroke="white" strokeWidth="3" />
    </svg>
  )
}
function Destination({ right, exit }: { right: boolean; exit: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 80 80">
      {exit ? (
        <>
          <rect width="80" height="80" fill={right ? '#f7c689' : '#96cdeb'} />
          {right ? (
            <>
              <path fill="#57a4a0" d="M0 55H80V80H0Z" />
              <path d="M0 59Q40 -15 80 59H62Q40 18 18 59Z" fill="#ad6050" stroke="#502b40" strokeWidth="4" />
              <path d="M18 65H48M45 71H61" stroke="#fff3cb" strokeWidth="3" />
            </>
          ) : (
            <path
              fill="#fff7df"
              stroke="#875269"
              strokeWidth="3"
              d="M19 58a12 12 0 0 1 0-24a19 19 0 0 1 37-2a13 13 0 1 1 4 26Z"
            />
          )}
        </>
      ) : !right ? (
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
  const exit = index >= 2
  const right = state.points.right
  const [, refresh] = useReducer((n: number) => n + 1, 0)
  const grip = useRef<{ id: number; x: number; dragged: boolean } | null>(null)
  function choose(next: boolean) {
    if (state.paused || !state.points.choose(index, next)) return
    state.sound.enable()
    state.sound.couple()
    refresh()
  }
  function toggle() {
    choose(!right)
  }
  function slide(e: PointerEvent) {
    const p = grip.current
    if (!p || p.id !== e.pointerId) return
    const dx = e.clientX - p.x
    if (Math.abs(dx) < 10 && !p.dragged) return
    p.dragged = true
    const b = e.currentTarget.getBoundingClientRect()
    const offset = e.clientX - (b.left + b.width / 2)
    if (Math.abs(offset) > 4) choose(offset > 0)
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
  function button(to: boolean, label: string) {
    return (
      <button className="place" aria-label={label} aria-pressed={right === to} onClick={() => choose(to)}>
        {to && exit && state.points.destination === '尼罗河' ? (
          <NileSign />
        ) : to && exit && state.points.destination === '富士山' ? (
          <FujiSign />
        ) : to && exit && state.points.destination !== '江南' ? (
          <Ticket place={state.points.destination} season={state.almanac.season} />
        ) : (
          <Destination right={to} exit={exit} />
        )}
      </button>
    )
  }
  return (
    <div
      role="group"
      aria-label="前方岔路口"
      className="turnout"
      data-route={right ? 'right' : 'left'}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') choose(false)
        if (e.key === 'ArrowRight') choose(true)
      }}
    >
      {button(false, exit ? '沿云海直行' : '去雪山')}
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
      {button(true, exit ? '去' + state.points.destination : '去大海')}
    </div>
  )
}
