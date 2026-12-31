import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Workshop, WorkshopButton } from './Workshop'
import { SeasonButton, Seasons } from './Seasons'
import { Stations, StationButton } from './Stations'
import { Turnout } from './Turnout'
import { Yard, YardButton } from './Yard'
import { Garage, GarageButton } from './Garage'
import { drive, controls } from './drive'
import { Views, Switches, Whistle, Throttle } from './Controls'
import { ReviewFloatingWindow } from './kit/harness/floating-window'
import { AssetGallery } from './kit/gallery/frame'
import './style.css'

type Panel = 'stations' | 'seasons' | 'garage' | 'workshop' | 'yard'
function Game() {
  const [state] = useState(controls),
    canvas = useRef<HTMLCanvasElement>(null)
  const [view, select] = useState(state.view)
  const [approach, setApproach] = useState(state.points.approach)
  const [panel, show] = useState<Panel | null>(null)
  const [vehicle, setVehicle] = useState(state.vehicle)
  function open(name: Panel) {
    if (state.horn || state.paused) return
    state.paused = true
    state.sound.stopWheels()
    state.sound.setRain(0)
    state.sound.setTunnel(0)
    show(name)
  }
  function close() {
    state.paused = false
    show(null)
  }
  useEffect(() => {
    state.view = view
  }, [view, state])
  useEffect(() => drive(canvas.current!, state, select, setApproach), [state])
  return (
    <main
      data-view={Math.round(view)}
      className="game toy"
      onContextMenu={(e) => e.preventDefault()}
      onPointerUpCapture={() => state.sound.enable()}
      onPointerDownCapture={() => state.sound.enable()}
    >
      <canvas
        ref={canvas}
        aria-label={
          vehicle.name +
          (state.points.excursion
            ? '驶过' + state.points.excursion
            : state.points.onNile
              ? '驶过尼罗河畔'
              : state.points.onLake
                ? '驶过富士山下的湖'
                : state.points.onRiver
                  ? '驶过烟雨江南'
                  : '穿行在落日云海间')
        }
      />
      <h1>
        云间列车
        <svg viewBox="0 0 194 18" aria-hidden="true">
          <path
            fill="currentColor"
            d="M0 9Q31 5 83 8Q36 12 0 9M194 9Q160 5 111 8Q163 12 194 9M97 0Q99 7 107 9Q99 10 97 18Q95 10 87 9Q95 7 97 0"
          />
        </svg>
      </h1>
      <div className="train-tools">
        <GarageButton open={() => open('garage')} />
        <WorkshopButton open={() => open('workshop')} />
        <YardButton open={() => open('yard')} />
        <SeasonButton season={state.almanac.season} open={() => open('seasons')} />
        <StationButton open={() => open('stations')} />
      </div>
      {panel === 'stations' && <Stations state={state} leave={close} />}
      {panel === 'seasons' && <Seasons state={state} leave={close} />}
      {panel === 'yard' && <Yard state={state} leave={close} />}
      {panel === 'workshop' && <Workshop state={state} leave={close} />}
      {panel === 'garage' && (
        <Garage
          state={state}
          leave={(next) => {
            state.vehicle = next
            setVehicle(next)
            close()
          }}
        />
      )}
      {approach >= 0 && <Turnout key={approach} state={state} index={approach} />}
      <Switches state={state} />
      <Whistle state={state} />
      <Views view={view} select={select} />
      <Throttle state={state} />
    </main>
  )
}
function Samples() {
  const [state] = useState(controls)
  useEffect(() => () => state.sound.dispose(), [state])
  const [view, select] = useState(1)
  const items = [
    <Whistle state={state} />,
    <Throttle state={state} />,
    <Views view={view} select={select} />,
    <Switches state={state} />,
  ].map((part, i) => ({
    id: ['Whistle', 'Throttle', 'Views', 'Switches'][i],
    kind: 'component' as const,
    group: '驾驶',
    title: ['汽笛', '驾驶杆', '观察视角', '车灯与声音'][i],
    importPath: 'src/Controls.tsx',
    source: '云间列车',
    specimen: (
      <div className="toy sample" onPointerDownCapture={() => state.sound.enable()}>
        {part}
      </div>
    ),
  }))
  return <AssetGallery title="云间列车 · 构件区" specimens={items} />
}
function App() {
  const [hash, route] = useState(location.hash)
  useEffect(() => {
    const change = () => route(location.hash)
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  const samples = hash === '#assets'
  return (
    <>
      {samples ? <Samples /> : <Game />}
      {(samples || hash === '#app') && (
        <ReviewFloatingWindow
          className="top-28"
          globalControls={
            <div className="flex gap-4 underline">
              <a href="#app">应用原型</a>
              <a href="#assets">构件区</a>
              <a href="#play">自由驾驶</a>
            </div>
          }
        />
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
