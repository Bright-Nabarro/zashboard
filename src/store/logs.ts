import { LOG_LEVEL } from '@/constant'
import { stripAnsi } from '@/helper/ansi'
import { useStorage } from '@vueuse/core'
import { ref } from 'vue'

// 完整的 logs ref 与流控状态(暂停 / 级别)由组装层维护并组装,store 仅直接引用,不再参与组装。
export { initLogs, isPaused, logLevel, logs, stopLogs, supportedLogLevels } from '@/assembly/logs'

// 纯视图侧的筛选状态(在 LogsPage 中过滤渲染,不参与日志组装)。
export const logFilter = ref('')
export const logDisplayLevel = ref('')
export const logCategoryFilter = ref('')
export const logFilterRegex = useStorage<string>('config/log-filter-regex', '')
export const logFilterEnabled = useStorage<boolean>('config/log-filter-enabled', false)

export const LOG_LEVEL_ORDER = [
  LOG_LEVEL.Trace,
  LOG_LEVEL.Debug,
  LOG_LEVEL.Info,
  LOG_LEVEL.Warning,
  LOG_LEVEL.Error,
  LOG_LEVEL.Fatal,
  LOG_LEVEL.Panic,
]

export const isLogLevelAtLeast = (level: string, minimum: string) => {
  if (!minimum) {
    return true
  }

  const levelIndex = LOG_LEVEL_ORDER.indexOf(level as LOG_LEVEL)
  const minimumIndex = LOG_LEVEL_ORDER.indexOf(minimum as LOG_LEVEL)

  if (levelIndex === -1 || minimumIndex === -1) {
    return level === minimum
  }

  return levelIndex >= minimumIndex
}

export const getLogCategory = (payload: string, isSingBoxCore: boolean) => {
  const strippedPayload = stripAnsi(payload)

  if (isSingBoxCore) {
    const bracketEndIndex = strippedPayload.startsWith('[') ? strippedPayload.indexOf(']') : -1
    const startIndex = bracketEndIndex === -1 ? 0 : bracketEndIndex + 2
    const endIndex = strippedPayload.indexOf(':', startIndex)

    return (
      endIndex === -1
        ? strippedPayload.slice(startIndex)
        : strippedPayload.slice(startIndex, endIndex + 1)
    ).trim()
  }

  const index = strippedPayload.indexOf(' ')

  return (index === -1 ? strippedPayload : strippedPayload.slice(0, index)).trim()
}

// sing-box 日志以连接 id 开头,如 [3829292130 5ms] router: match[0]
export const getLogConnectionID = (payload: string) => {
  return stripAnsi(payload).match(/^\[(\d+)\s[^\]]*\]/)?.[1] ?? null
}
