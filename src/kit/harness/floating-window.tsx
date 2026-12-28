import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, SlidersHorizontal } from 'lucide-react'
import { cn } from '../ui/lib/utils'
import { Badge } from '../ui/components/ui/badge'

type Position = { x: number; y: number }

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max))
}

const DRAG_THRESHOLD = 4
const KEYBOARD_STEP = 16
const EDGE_MARGIN = 16

/**
 * 标题行顶边锚定的可拖动定位：position.y 是用户放置的标题行 top（收起态位置），
 * 展开收起不改变它。指针拖动与方向键移动更新 position；视口尺寸变化时重新钳制。
 * dragged 区分「点击」与「拖动」：指针移动超过阈值后置位，供标题行抑制随后的开合点击。
 */
function useFloatingDrag<T extends HTMLElement>() {
  const [position, setPosition] = useState<Position>()
  const [dragging, setDragging] = useState(false)
  const ref = useRef<T | null>(null)
  const dragged = useRef(false)
  const session = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number; width: number; height: number } | null>(null)

  function begin(event: ReactPointerEvent) {
    if (event.button !== 0) return
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    dragged.current = false
    session.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, originX: rect.left, originY: rect.top, width: rect.width, height: rect.height }
    setDragging(true)
    try { event.currentTarget.setPointerCapture?.(event.pointerId) } catch { /* 部分环境不支持指针捕获；不捕获时仍可拖动 */ }
  }

  function move(event: ReactPointerEvent) {
    const state = session.current
    if (!state || state.pointerId !== event.pointerId) return
    const dx = event.clientX - state.startX
    const dy = event.clientY - state.startY
    if (!dragged.current && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
    dragged.current = true
    setPosition({
      x: clamp(state.originX + dx, 0, Math.max(0, window.innerWidth - state.width)),
      y: clamp(state.originY + dy, 0, Math.max(0, window.innerHeight - state.height)),
    })
  }

  function end(event: ReactPointerEvent) {
    if (session.current?.pointerId !== event.pointerId) return
    session.current = null
    setDragging(false)
  }

  function nudge(dx: number, dy: number) {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    setPosition(current => ({
      x: clamp((current?.x ?? rect.left) + dx, 0, Math.max(0, window.innerWidth - rect.width)),
      y: clamp((current?.y ?? rect.top) + dy, 0, Math.max(0, window.innerHeight - rect.height)),
    }))
  }

  useEffect(() => {
    if (!position) return
    const onResize = () => {
      const rect = ref.current?.getBoundingClientRect()
      if (!rect) return
      setPosition({ x: clamp(position.x, 0, Math.max(0, window.innerWidth - rect.width)), y: clamp(position.y, 0, Math.max(0, window.innerHeight - rect.height)) })
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [position])

  const dragProps = { onPointerDown: begin, onPointerMove: move, onPointerUp: end, onPointerCancel: end }
  return { ref, position, dragging, dragged, nudge, dragProps }
}

export type ReviewFloatingWindowProps = {
  /** 浮窗的无障碍名称与显示名称：收起形态作为标题行文字，展开形态作为面板标题，两种形态同名。 */
  label?: string
  /** 标题行旁的工具标注，用于与被评审界面区分。 */
  badgeText?: string
  /** 面板主体底部的边界说明，随内容区一起收起。传 null 可隐藏。 */
  note?: ReactNode
  /** 初始是否展开。 */
  defaultOpen?: boolean
  className?: string
  /** 常驻的全局控制：入口切换、明暗主题等，作用于整个原型工程。 */
  globalControls?: ReactNode
  /** 全局控制区的小标题。 */
  globalLabel?: ReactNode
  /** 页面控制区的小标题。 */
  pageLabel?: ReactNode
  /** 页面控制：场景切换、数据重置等，作用于当前入口的页面；无页面控制时该区整体不渲染。 */
  children?: ReactNode
}

/**
 * 评审浮窗：本体唯一，随状态改变形态——收起只露标题行，展开后内容从标题行下方长出。
 * 标题行位于面板顶部，是浮窗自身的常驻部分、唯一的展开/收起入口兼拖动把手：
 * 指针拖动标题行或在其聚焦后按方向键（每次 16px）改变的是用户放置的标题行位置，展开收起不改变它。
 * 展开时标题行优先原地不动、内容向下生长；下方空间不足时标题行上移补位（面板完整优先），收起后回到用户放置的位置。
 * 默认贴边固定于视口右上角（顶边锚定），展开时标题行原地不动、内容向下生长；拖动或键盘移动后改用 left/top 内联坐标记录用户放置的标题行位置（标题行顶边锚定）。
 * 浮窗悬浮于页面之上、不进入原型页面内容流，用于承载评审侧控制，
 * 避免评审者把控制按钮误认为被评审界面的产品功能。
 * 内容分「全局控制」与「页面控制」两区：前者常驻（入口切换、主题），后者随当前页面提供（场景、数据重置）。
 * 业务交互（搜索、筛选、编辑、保存）不放在本浮窗，仍由原型页面内的产品控件承担。
 */
export function ReviewFloatingWindow({
  label = '评审控制',
  badgeText = '评审工具',
  note = '本浮窗属于评审工具，其中的控件与提示不属于被评审的界面。',
  defaultOpen = false,
  className,
  globalControls,
  globalLabel = '全局控制',
  pageLabel = '页面控制',
  children,
}: ReviewFloatingWindowProps) {
  const [open, setOpen] = useState(defaultOpen)
  const bodyId = useId()
  const titleRef = useRef<HTMLButtonElement | null>(null)
  const bodyRef = useRef<HTMLDivElement | null>(null)
  const bodyInnerRef = useRef<HTMLDivElement | null>(null)
  const drag = useFloatingDrag<HTMLDivElement>()
  const [visibleTop, setVisibleTop] = useState<number>()

  useEffect(() => { if (open) bodyRef.current?.focus() }, [open])

  /**
   * 渲染位置的补位计算：标题行顶边锚定优先保持用户放置的位置；
   * 展开后下方空间不足时，标题行上移到恰好完整容纳面板的位置（面板完整优先）；
   * 收起后回到用户放置的位置。默认贴边（未拖动）时不参与，容器由顶边锚定自动向下生长。
   */
  useLayoutEffect(() => {
    if (!drag.position) return
    if (!open) {
      setVisibleTop(drag.position.y)
      return
    }
    const titleHeight = titleRef.current?.offsetHeight ?? 0
    const bodyHeight = bodyInnerRef.current?.scrollHeight ?? 0
    const full = Math.min(titleHeight + bodyHeight, window.innerHeight * 0.7)
    setVisibleTop(clamp(drag.position.y, 0, Math.max(0, window.innerHeight - EDGE_MARGIN - full)))
  }, [open, drag.position])

  function onWindowKeyDown(event: ReactKeyboardEvent) {
    if (event.key === 'Escape') {
      event.stopPropagation()
      setOpen(false)
      titleRef.current?.focus()
    }
  }

  function onTitleKeyDown(event: ReactKeyboardEvent) {
    if (event.key === 'ArrowLeft') { drag.nudge(-KEYBOARD_STEP, 0); event.preventDefault() }
    else if (event.key === 'ArrowRight') { drag.nudge(KEYBOARD_STEP, 0); event.preventDefault() }
    else if (event.key === 'ArrowUp') { drag.nudge(0, -KEYBOARD_STEP); event.preventDefault() }
    else if (event.key === 'ArrowDown') { drag.nudge(0, KEYBOARD_STEP); event.preventDefault() }
  }

  const hasGlobal = globalControls != null && globalControls !== false && globalControls !== true
  const hasPage = children != null && children !== false && children !== true
  return createPortal(
    <div
      ref={drag.ref}
      role='region'
      aria-label={label}
      data-state={open ? 'open' : 'closed'}
      data-testid='review-floating-window'
      onKeyDown={onWindowKeyDown}
      className={cn(
        'fixed z-50 flex max-h-[70dvh] w-80 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border-2 border-dashed border-primary/60 bg-background/95 text-foreground shadow-lg backdrop-blur',
        drag.position
          ? (drag.dragging ? 'transition-none' : 'transition-[top] duration-200 ease-out motion-reduce:transition-none')
          : 'top-4 end-4',
        className,
      )}
      style={drag.position ? { left: drag.position.x, top: visibleTop } : undefined}
    >
      <button
        ref={titleRef}
        type='button'
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => { if (drag.dragged.current) return; setOpen(previous => !previous) }}
        onKeyDown={onTitleKeyDown}
        {...drag.dragProps}
        className='flex w-full shrink-0 cursor-grab touch-none items-center gap-2 border-b border-dashed px-3 py-2.5 outline-none transition-colors hover:bg-accent/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 active:cursor-grabbing'
      >
        <SlidersHorizontal aria-hidden='true' className='size-4 shrink-0 text-primary' />
        <span className='min-w-0 truncate text-sm font-semibold'>{label}</span>
        <Badge variant='secondary' aria-hidden='true' className='ms-auto shrink-0'>{badgeText}</Badge>
        <ChevronDown aria-hidden='true' className={cn('size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none', open ? 'rotate-180' : '')} />
      </button>
      <div
        id={bodyId}
        ref={bodyRef}
        tabIndex={-1}
        inert={!open}
        data-testid='review-floating-window-body'
        className='grid min-h-0 flex-1 transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none'
        style={{ gridTemplateRows: open ? 'minmax(0, 1fr)' : 'minmax(0, 0fr)' }}
      >
        <div
          ref={bodyInnerRef}
          className={cn(
            'min-h-0 space-y-3 overflow-y-auto p-3 transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none',
            open ? 'translate-x-0 translate-y-0 opacity-100' : 'translate-x-4 translate-y-4 opacity-0',
          )}
        >
          {hasGlobal && (
            <section aria-label={typeof globalLabel === 'string' ? globalLabel : undefined} data-testid='review-floating-window-global' className='space-y-2'>
              <p className='text-xs font-medium text-muted-foreground'>{globalLabel}</p>
              {globalControls}
            </section>
          )}
          {hasGlobal && hasPage && <div className='border-t border-dashed' />}
          {hasPage && (
            <section aria-label={typeof pageLabel === 'string' ? pageLabel : undefined} data-testid='review-floating-window-page' className='space-y-2'>
              <p className='text-xs font-medium text-muted-foreground'>{pageLabel}</p>
              {children}
            </section>
          )}
          {note != null && <p className='border-t border-dashed pt-2 text-xs leading-relaxed text-muted-foreground'>{note}</p>}
        </div>
      </div>
    </div>,
    document.body,
  )
}
