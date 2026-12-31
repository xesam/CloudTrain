import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, CloudFog, CloudRain, RefreshCw, Snowflake, Sun, CloudSun, X } from 'lucide-react'
import { viaTunnel } from './junction'
import type { Controls } from './drive'
import { seasons, skies, type Season } from './almanac'
import { postcard } from './jiangnan'
import './seasons.css'

const icons = { 自然: CloudSun, 晴天: Sun, 下雨: CloudRain, 起雾: CloudFog, 下雪: Snowflake }
const captions = { 春天: '柳岸春雨', 夏天: '荷塘听雷', 秋天: '银杏金黄', 冬天: '石桥初雪' }
const leaves = { 春天: '#a4cf59', 夏天: '#49bc90', 秋天: '#ffa92b', 冬天: '#a9e4ff' }

export function SeasonButton({ season, open }: { season: Season; open: () => void }) {
  return (
    <button className="garage-key" aria-label="江南四季" aria-haspopup="dialog" onClick={open}>
      <svg viewBox="0 0 48 48" aria-hidden="true" stroke="#652e31" strokeWidth="3" strokeLinejoin="round">
        <path fill={leaves[season]} d="M22 36Q17 24 2 19Q4 7 19 4L24 15L28 4Q42 6 46 19Q32 23 26 36Z" />
        <path d="M12 15Q24 25 24 44M35 14Q26 22 24 34" fill="none" strokeLinecap="round" />
      </svg>
    </button>
  )
}

function Picture({ season }: { season: Season }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    postcard(ref.current!.getContext('2d')!, season)
  }, [season])
  return <canvas ref={ref} width={400} height={480} aria-hidden="true" />
}

export function Seasons({ state, leave }: { state: Controls; leave: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [book, set] = useState(state.almanac)
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      className="garage seasons"
      ref={dialog}
      aria-labelledby="seasons-heading"
      onCancel={(e) => {
        e.preventDefault()
        leave()
      }}
    >
      <header>
        <h2 id="seasons-heading">银杏树的一年</h2>
        <button aria-label="取消换季" className="garage-close" onClick={leave}>
          <X />
        </button>
      </header>
      <p>
        {state.points.onRiver
          ? '江南 · 继续从这里开'
          : viaTunnel(state.points.ticket)
            ? '江南的四季 · 下次去江南时生效'
            : '去江南 · 第三次选路时点石桥'}
      </p>
      <div className="trees" role="group" aria-label="选择季节">
        {seasons.map((season) => (
          <button
            key={season}
            aria-label={season}
            aria-pressed={season === book.season}
            onClick={() => set({ season, sky: '自然', cycle: false })}
          >
            <Picture season={season} />
            <strong>{season}</strong>
            <span>{captions[season]}</span>
            {season === book.season && <Check aria-hidden="true" />}
          </button>
        ))}
      </div>
      <div className="skies" role="group" aria-label="选择天气">
        {skies.map((sky) => {
          const Icon = icons[sky]
          return (
            <button
              key={sky}
              aria-pressed={book.sky === sky}
              disabled={sky === '下雪' && book.season !== '冬天'}
              onClick={() => set({ ...book, sky, cycle: false })}
            >
              <Icon aria-hidden="true" />
              <strong>{sky}</strong>
            </button>
          )
        })}
      </div>
      <footer>
        <button
          className="cycle"
          aria-pressed={book.cycle}
          onClick={() => set({ ...book, cycle: !book.cycle })}
        >
          <RefreshCw aria-hidden="true" />
          <strong>每趟换季</strong>
        </button>
        <button
          className="depart"
          onClick={() => {
            state.almanac = book
            leave()
          }}
        >
          出发 <ArrowRight />
        </button>
      </footer>
    </dialog>
  )
}
