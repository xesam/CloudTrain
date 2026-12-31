import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, X } from 'lucide-react'
import { excursions, type Place } from './excursions'
import { postcard } from './jiangnan'
import { nileCard } from './nile'
import { summitCard } from './fuji'
import { box, gradient, halo, line, oval, path, random } from './paint'
import type { Controls } from './drive'
import type { Station } from './junction'
import type { Season } from './almanac'

export function StationButton({ open }: { open: () => void }) {
  return (
    <button className="garage-key" aria-label="看图选站" onClick={open} aria-haspopup="dialog">
      <svg viewBox="0 0 48 48" aria-hidden="true" stroke="#682f33" strokeWidth="3" strokeLinejoin="round">
        <path d="M3 9L17 4L31 10L45 5V38L31 44L17 38L3 43Z" fill="#ffe599" />
        <path d="M17 4L31 10V44L17 38Z" fill="#82c5ac" />
        <path d="M6 34Q19 16 30 31T41 25" fill="none" strokeDasharray="4 3" />
        <path d="M33 27Q13 4 33 3Q52 4 33 27Z" fill="#fa5337" />
        <circle cx="33" cy="12" r="4" stroke="none" fill="#fff8c7" />
      </svg>
    </button>
  )
}
export function Ticket({ place, season }: { place: Station; season: Season }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!.getContext('2d')!
    if (place === '尼罗河') return nileCard(c)
    if (place === '江南') return postcard(c, season)
    if (place === '富士山') return summitCard(c)
    c.save()
    c.scale(2, 2)
    if (place !== '云海') {
      excursions[place].card(c)
      c.restore()
      return
    }
    c.fillStyle = gradient(c, 0, 0, 0, 200, '#71549c', '#ff9471', '#ffe798')
    c.fillRect(0, 0, 200, 240)
    halo(c, 136, 88, 78, '#fff4a3')
    oval(c, 136, 88, 36, 36, '#fffabc')
    const rand = random(199)
    for (const [i, color] of ['#fff1b9', '#ffb376', '#da716c', '#9c5371'].entries()) {
      for (let j = 0; j < 28; j++) oval(c, rand() * 200, 155 + i * 29 + rand() * 25, 27, 28, color)
    }
    for (const x of [27, 169]) {
      box(c, x, 88, 7, 158, 2, '#653243')
      box(c, x - 3, 84, 13, 9, 2, '#8f3d44')
      oval(c, x + 3, 82, 3, 3, '#ffffb1')
    }
    path(c, 'M-10 126L30 89Q101 178 173 89L209 131', 'transparent', '#643146', 3)
    for (let i = 1; i < 14; i++)
      line(c, 30 + 10 * i, 90 + 44 * Math.sin((i * Math.PI) / 14), 30 + 10 * i, 161, '#643146', 1.6)
    line(c, 0, 161, 200, 161, '#552339', 10)
    line(c, 0, 157, 200, 157, '#ffe48b', 2)
    c.restore()
  }, [place, season])
  return <canvas ref={ref} width={400} height={480} aria-hidden="true" />
}
const captions: Record<Station, string> = {
  云海: '沿环线直行',
  江南: '石桥与银杏',
  富士山: '雪顶与倒影',
  尼罗河: '金字塔与白帆',
  ...(Object.fromEntries(Object.entries(excursions).map(([name, place]) => [name, place.caption])) as Record<
    Place,
    string
  >),
}
const places: Station[] = Object.keys(captions) as Station[]
export function Stations({ state, leave }: { state: Controls; leave: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { points } = state
  const [station, set] = useState(points.ticket)
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      className="garage seasons stations"
      ref={dialog}
      aria-label="看图选站"
      onCancel={(e) => {
        e.preventDefault()
        leave()
      }}
    >
      <header>
        <h2>看图选站</h2>
        <button className="garage-close" aria-label="取消选站" onClick={leave}>
          <X />
        </button>
      </header>
      <p>
        {points.connecting ? '离开江南' : points.onBranch ? '下一圈' : '第三处岔路'} · 到了路口还可以拨红球
      </p>
      <div className="trees" role="group" aria-label="目的地">
        {places.map((place) =>
          points.connecting && place === '江南' ? null : (
            <button
              key={place}
              aria-label={place}
              aria-pressed={station === place}
              onClick={() => set(place)}
            >
              <Ticket place={place} season={state.almanac.season} />
              <strong>{place}</strong>
              <span>{captions[place]}</span>
              {station === place && <Check aria-hidden="true" />}
            </button>
          ),
        )}
      </div>
      <footer>
        <button
          className="depart"
          onClick={() => {
            points.reserve(station)
            leave()
          }}
        >
          出发 <ArrowRight />
        </button>
      </footer>
    </dialog>
  )
}
