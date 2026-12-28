import { type ReactNode } from 'react'
import { cn } from '../ui/lib/utils'

export type SubNavigationItem = {
  id: string
  title: string
  href?: string
  disabled?: boolean
  meta?: ReactNode
}

export function SubNavigation({
  items,
  activeItemId,
  onNavigate,
  label = '页面子导航',
  className,
}: {
  items: SubNavigationItem[]
  activeItemId?: string
  onNavigate?: (item: SubNavigationItem) => void
  label?: string
  className?: string
}) {
  return <nav aria-label={label} className={cn('min-w-0', className)}>
    <ul className='flex gap-1 overflow-x-auto pb-2 lg:sticky lg:top-20 lg:flex-col lg:overflow-visible lg:pb-0'>
      {items.map(item => <li key={item.id} className='shrink-0 lg:shrink'>
        {item.href
          ? <a href={item.href} aria-current={item.id === activeItemId ? 'page' : undefined}
              aria-disabled={item.disabled || undefined}
              tabIndex={item.disabled ? -1 : undefined}
              onClick={event => {
                if (item.disabled) event.preventDefault()
                else onNavigate?.(item)
              }}
              className={cn('flex min-h-9 items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm font-medium outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50',
                item.id === activeItemId ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground',
                item.disabled && 'opacity-50', 'lg:w-full')}>
              <span>{item.title}</span>
              {item.meta != null && <span aria-hidden='true' className='text-xs tabular-nums text-muted-foreground'>{item.meta}</span>}
            </a>
          : <button type='button' aria-current={item.id === activeItemId ? 'page' : undefined}
              disabled={item.disabled}
              onClick={() => onNavigate?.(item)}
              className={cn('flex min-h-9 items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm font-medium outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50',
                item.id === activeItemId ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground', 'lg:w-full')}>
              <span>{item.title}</span>
              {item.meta != null && <span aria-hidden='true' className='text-xs tabular-nums text-muted-foreground'>{item.meta}</span>}
            </button>}
      </li>)}
    </ul>
  </nav>
}
