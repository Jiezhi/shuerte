/** 游戏模式：sequential 按顺序找（数字/字母）；target 语音报目标（汉字） */
export type GameMode = 'sequential' | 'target'

export type SpeechLang = 'zh-CN' | 'en-US'

export interface ContentItem {
  /** 同一内容集内唯一，通常与 display 相同 */
  readonly id: string
  /** 格子中显示的内容 */
  readonly display: string
  /** 语音朗读文本 */
  readonly speech: string
}

export interface LevelDef {
  /** 关卡 id，同一内容集内唯一 */
  readonly id: string
  /** 关卡名称（家长可见） */
  readonly name: string
  /** 网格边长 */
  readonly grid: 2 | 3 | 4
  /** 内容池；target 模式随机抽取 grid² 个，sequential 模式取前 grid² 个 */
  readonly pool: readonly ContentItem[]
}

export interface ContentSet {
  readonly id: string
  readonly name: string
  /** 首页图标（emoji） */
  readonly icon: string
  /** 主题色 CSS 变量名，如 '--color-info' */
  readonly colorVar: string
  readonly lang: SpeechLang
  readonly mode: GameMode
  readonly levels: readonly LevelDef[]
}

/** 一局游戏的布局计划 */
export interface RoundPlan {
  /** 按格子位置排列的单元 */
  readonly cells: readonly CellPlan[]
  /** 应被找到的顺序（内容 id 序列） */
  readonly targetOrder: readonly string[]
}

export interface CellPlan {
  readonly id: string
  readonly item: ContentItem
}

export interface GameSettings {
  readonly voiceOn: boolean
  readonly sfxOn: boolean
}

export interface RoundRecord {
  readonly setId: string
  readonly levelId: string
  readonly stars: 1 | 2 | 3
  readonly elapsedMs: number
  readonly mistakes: number
  readonly playedAt: number
}

/** 按内容集+关卡索引的最佳纪录 */
export type RecordsMap = Readonly<Record<string, RoundRecord>>
