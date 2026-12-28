import type { ReactNode } from 'react'

/** 资产类别：基础组件、布局或页面模式。 */
export type SpecimenKind = 'component' | 'layout' | 'pattern'

/**
 * 构件样板条目：`id` 对应资产清单中的资产 id（如 `ui/dialog`）。
 * `importPath` 与 `source` 由使用方按自己的来源记录填充，可省略。
 */
export type Specimen = {
  id: string
  kind: SpecimenKind
  group: string
  title: string
  description?: string
  importPath?: string
  source?: string
  specimen: ReactNode
}

/** 分组元数据：每个类别下的样板分组，供构件区子导航展示。 */
export type SpecimenGroup = {
  kind: SpecimenKind
  id: string
  title: string
  description?: string
}
