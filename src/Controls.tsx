import { useRef, useState, useEffect, type PointerEvent } from 'react'
import {
  Cloud,
  MountainSnow,
  TrainFront,
  ShipWheel,
  Volume2,
  VolumeX,
  Lightbulb,
  LightbulbOff,
  Rabbit,
  Turtle,
  Square,
} from 'lucide-react'
import type { Controls } from './drive'

export function Views({ view, select }: { view: number; select: (i: number) => void }) {
  return (
    <div className="views" role="group" aria-label="观察视角">
      {[Cloud, MountainSnow, TrainFront, ShipWheel].map((Icon, i) => (
        <button
          key={i}
          aria-label={['云海远景', '风景视角', '跟随视角', '车轮视角'][i]}
          aria-pressed={Math.round(view) === i - 1}
          onClick={() => select(i - 1)}
        >
          <Icon />
        </button>
      ))}
    </div>
  )
}
export function Switches({ state }: { state: Controls }) {
  const [lit, light] = useState(state.light),
    [mute, silence] = useState(state.sound.muted)
  return (
    <div className="switches">
      <button
        aria-label="车灯"
        aria-pressed={lit}
        onClick={() => {
          light(!lit)
          state.light = !lit
        }}
      >
        {lit ? <Lightbulb /> : <LightbulbOff />}
      </button>
      <button
        aria-label="声音"
        aria-pressed={!mute}
        onClick={() => {
          silence(!mute)
          state.sound.mute(!mute)
        }}
      >
        {mute ? <VolumeX /> : <Volume2 />}
      </button>
    </div>
  )
}
export function Whistle({ state }: { state: Controls }) {
  const [pull, move] = useState(0),
    owner = useRef<number | null>(null),
    origin = useRef(0)
  function ring(n: number) {
    move(n)
    state.horn = n > 0
    if (n) state.burst = 1
    state.sound.whistle(n > 0, state.vehicle)
  }
  useEffect(() => {
    const stop = () => {
      owner.current = null
      move(0)
      state.horn = false
      state.sound.whistle(false)
    }
    window.addEventListener('blur', stop)
    return () => window.removeEventListener('blur', stop)
  }, [state])
  function release(e: PointerEvent) {
    if (e.pointerId === owner.current) {
      owner.current = null
      ring(0)
    }
  }
  return (
    <button
      className="whistle"
      aria-label="汽笛"
      onPointerDown={(e) => {
        if (owner.current !== null) return
        owner.current = e.pointerId
        origin.current = e.clientY
        e.currentTarget.setPointerCapture(e.pointerId)
        ring(10)
      }}
      onPointerMove={(e) => {
        if (e.pointerId === owner.current) move(Math.max(10, Math.min(34, 10 + e.clientY - origin.current)))
      }}
      onPointerUp={release}
      onLostPointerCapture={release}
      onPointerCancel={release}
      onKeyDown={(e) => {
        if (!e.repeat && [' ', 'Enter'].includes(e.key)) {
          state.sound.enable()
          ring(12)
        }
      }}
      onKeyUp={() => ring(0)}
      onBlur={() => {
        if (owner.current === null) ring(0)
      }}
    >
      <span className="rope-head" />
      <span className="rope" style={{ height: 'calc(35% + ' + pull + 'px)' }} />
      <span className="ring" style={{ transform: 'translateY(' + pull + 'px)' }}>
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 30h10q13 0 24-13v30Q30 35 17 36H7z" fill="currentColor" />
          <path d="M6 26v14m11-4v5a7 7 0 0 0 14 0v-3m19-12 5-5m-4 11h7m-8 6 5 5" />
        </svg>
      </span>
    </button>
  )
}
export function Throttle({ state }: { state: Controls }) {
  const [speed, set] = useState(state.speed),
    owner = useRef<number | null>(null)
  function change(n: number) {
    state.speed = n < 0.075 ? 0 : Math.min(1, n)
    set(state.speed)
  }
  function drag(e: PointerEvent<HTMLDivElement>) {
    if (owner.current !== e.pointerId) return
    const { bottom, height } = e.currentTarget.getBoundingClientRect()
    change(((bottom - e.clientY) / height - 0.14) / 0.72)
  }
  function release(e: PointerEvent) {
    if (owner.current === e.pointerId) owner.current = null
  }
  return (
    <div
      className="throttle"
      role="slider"
      aria-label="驾驶杆"
      aria-orientation="vertical"
      aria-valuenow={Math.round(speed * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowUp') change(speed + 0.1)
        if (e.key === 'ArrowDown') change(speed - 0.1)
        if (e.key === 'Home') change(0)
        if (e.key === 'End') change(1)
      }}
      onPointerDown={(e) => {
        if (owner.current !== null) return
        owner.current = e.pointerId
        e.currentTarget.setPointerCapture(e.pointerId)
        drag(e)
      }}
      onPointerMove={drag}
      onPointerCancel={release}
      onPointerUp={release}
      onLostPointerCapture={release}
    >
      <span className="track">
        <span className="slot" />
        <span className="ticks" />
      </span>
      <Rabbit className="fast" />
      <Turtle className="slow" />
      <Square className="stop" fill="currentColor" />
      <span className="handle" style={{ top: 86 - 72 * speed + '%' }} />
    </div>
  )
}
