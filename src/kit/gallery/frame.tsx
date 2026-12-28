import { useMemo, useState, type ReactNode } from 'react'
import { Search } from 'lucide-react'
import { cn } from '../ui/lib/utils'
import { Button } from '../ui/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/components/ui/card'
import { Input } from '../ui/components/ui/input'
import { Separator } from '../ui/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/components/ui/tabs'
import { SubNavigation } from '../layouts/sub-navigation'
import { type Specimen, type SpecimenGroup, type SpecimenKind } from './types'

export const specimenKindTitles: Record<SpecimenKind, string> = {
  component: '基础控件',
  layout: '布局',
  pattern: '页面模式',
}

const KIND_ORDER: SpecimenKind[] = ['component', 'layout', 'pattern']

export type AssetGalleryProps = {
  /** 本次收录的样板条目，通常来自原型选用的资产闭包。 */
  specimens: Specimen[]
  /** 分组元数据；未覆盖的分组按分组 id 显示。 */
  groups?: SpecimenGroup[]
  title?: ReactNode
  description?: ReactNode
  searchLabel?: string
  className?: string
}

function SpecimenCard({ specimen }: { specimen: Specimen }) {
  return <Card className='min-w-0' data-testid={`specimen-${specimen.id.replace('/', '-')}`}>
    <CardHeader>
      <CardTitle className='text-base'>{specimen.title}</CardTitle>
      {(specimen.description || specimen.source) && <CardDescription>{specimen.description ?? `来源：${specimen.source}`}</CardDescription>}
    </CardHeader>
    <CardContent className='min-w-0'>{specimen.specimen}</CardContent>
    {specimen.importPath && (
      <CardFooter>
        <code className='max-w-full truncate rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground' title={specimen.importPath}>{specimen.importPath}</code>
      </CardFooter>
    )}
  </Card>
}

function KindSection({ specimens, kind, groups, searchLabel }: {
  specimens: Specimen[]
  kind: SpecimenKind
  groups: SpecimenGroup[]
  searchLabel: string
}) {
  const ofKind = useMemo(() => specimens.filter(specimen => specimen.kind === kind), [specimens, kind])
  const kindGroups = useMemo(() => {
    const known = groups.filter(group => group.kind === kind && ofKind.some(specimen => specimen.group === group.id))
    const knownIds = new Set(known.map(group => group.id))
    const extra = [...new Set(ofKind.filter(specimen => !knownIds.has(specimen.group)).map(specimen => specimen.group))]
    return [...known, ...extra.map((id): SpecimenGroup => ({ kind, id, title: id }))]
  }, [ofKind, groups, kind])
  const [search, setSearch] = useState('')
  const [groupId, setGroupId] = useState(kindGroups[0]?.id ?? '')
  const activeGroup = kindGroups.find(group => group.id === groupId) ?? kindGroups[0]
  const query = search.trim().toLowerCase()
  const matches = ofKind.filter(specimen => specimen.title.toLowerCase().includes(query))
  const visible = query ? matches : ofKind.filter(specimen => specimen.group === activeGroup?.id)
  const kindTitle = specimenKindTitles[kind]
  return <div className='flex min-w-0 flex-col gap-6 lg:flex-row lg:gap-8'>
    <SubNavigation
      label={`${kindTitle}分组`}
      className='shrink-0 lg:w-44 lg:self-start'
      items={kindGroups.map(group => ({
        id: group.id,
        title: group.title,
        meta: matches.filter(specimen => specimen.group === group.id).length,
      }))}
      activeItemId={query ? undefined : activeGroup?.id}
      onNavigate={item => { setGroupId(item.id); setSearch('') }}
    />
    <section aria-labelledby='specimen-group-title' className='min-w-0 flex-1 space-y-6'>
      <div className='flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between'>
        <div className='min-w-0 space-y-1'>
          <h2 id='specimen-group-title' className='text-xl font-semibold tracking-tight'>{query ? '搜索结果' : activeGroup?.title}</h2>
          <p className='text-sm text-muted-foreground'>{query ? '按名称搜索本类全部构件，选择分组可返回分组浏览。' : activeGroup?.description}</p>
        </div>
        <div className='relative w-full xl:max-w-64'>
          <Search aria-hidden='true' className='pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground' />
          <Input type='search' placeholder='搜索构件…' aria-label={searchLabel} value={search} onChange={event => setSearch(event.target.value)} className='pl-9' />
        </div>
      </div>
      <p role='status' className='text-sm text-muted-foreground'>{query ? `找到 ${visible.length} 项构件` : `共 ${visible.length} 项构件`}</p>
      <div className={cn('grid min-w-0 items-start gap-4', kind === 'layout' || kind === 'pattern' ? 'grid-cols-1' : 'grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3')}>
        {visible.map(specimen => <SpecimenCard key={specimen.id} specimen={specimen} />)}
      </div>
      {!visible.length && (
        <div className='rounded-lg border border-dashed p-8 text-center'>
          <p className='font-medium'>没有匹配的构件</p>
          <p className='mt-1 text-sm text-muted-foreground'>试试其他名称，或清除搜索后按分组浏览。</p>
          <Button variant='outline' className='mt-4' onClick={() => setSearch('')}>清除搜索</Button>
        </div>
      )}
    </section>
  </div>
}

/**
 * 构件区框架：把一组样板条目按「基础控件 / 布局 / 页面模式」分类展示，
 * 提供分组子导航、名称搜索和带导入方式标注的样板卡片。
 * 框架只消费传入的条目；收录范围由调用方按本次原型选用的资产闭包决定。
 */
export function AssetGallery({ specimens, groups = [], title = '构件区', description, searchLabel = '搜索构件名称', className }: AssetGalleryProps) {
  const kinds = useMemo(() => KIND_ORDER.filter(kind => specimens.some(specimen => specimen.kind === kind)), [specimens])
  return <div className={cn('mx-auto w-full max-w-7xl space-y-6 px-4 py-6 md:px-6', className)}>
    <div className='space-y-1'>
      <h1 className='text-2xl font-bold tracking-tight'>{title}</h1>
      {description && <div className='text-sm text-muted-foreground'>{description}</div>}
    </div>
    <Separator />
    {kinds.length > 1 ? (
      <Tabs defaultValue={kinds[0]}>
        <TabsList className='max-w-full'>
          {kinds.map(kind => <TabsTrigger key={kind} value={kind}>{specimenKindTitles[kind]}</TabsTrigger>)}
        </TabsList>
        {kinds.map(kind => (
          <TabsContent key={kind} value={kind} className='pt-6'>
            <KindSection specimens={specimens} kind={kind} groups={groups} searchLabel={searchLabel} />
          </TabsContent>
        ))}
      </Tabs>
    ) : kinds.length === 1 ? (
      <KindSection specimens={specimens} kind={kinds[0]} groups={groups} searchLabel={searchLabel} />
    ) : (
      <div className='rounded-lg border border-dashed p-8 text-center'>
        <p className='font-medium'>没有可展示的构件</p>
        <p className='mt-1 text-sm text-muted-foreground'>先复制共享资产闭包，再为收录的资产生成样板条目。</p>
      </div>
    )}
  </div>
}
