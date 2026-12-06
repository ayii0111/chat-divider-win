import type { EngineInterface, Register, RenderInput } from 'claude-code'
import type { ClosedAt } from '../types'

// 兩條線：
//   reply 回覆線 — 畫在每回合最後一則回覆的下方，時間為回合結束時間
//   ask   提案線 — 畫在 AskUserQuestion 選項卡片上方，卡片顯示當下就看得到
const REPLY = { marker: '◆', color: '#81a1c1' } // Nord frost blue
const ASK = { marker: '◇', color: '#cca300' } // mustard yellow
const ICON = '⏱'

const closedAt = { plugin: 'chat-divider', key: 'closedAt' } as const

// 提案卡片第一次繪製的時間，避免縮放重繪時時間跳動
const askedAt = new Map<string, number>()

const clock = (ms: number) => {
  const d = new Date(ms)
  const pad = (n: number) => String(n).padStart(2, '0')

  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

// 一條撐滿可用寬度的線：線段放在 flexGrow 的 Box 裡截斷，
// 所以不用再像 shell 版那樣靠 margin 手動校正前綴長度，縮放視窗也會重排。
const divider = (
  $: EngineInterface,
  e: RenderInput,
  style: { marker: string; color: string },
  time: string,
) => {
  const { Box, Text } = $.ui.resolve(e)
  const columns = e.viewport?.columns ?? 80
  const suffix = `  ${ICON} ${time}`
  // 卡片外層不接受 height/overflow，只能算出精確長度：
  // padding 左 2 右 1 +「└ 」與 marker 共 3 + 後綴（⏱ 在終端機佔 2 格，string length 只算 1）
  // + 1 格保險免得折行；保險格讓右側視覺上也空 2 格，與左側一致
  const fixed = 3 + 3 + suffix.length + 1 + 1

  return (
    <Box flexDirection="row" paddingTop={1} paddingLeft={2} paddingRight={1}>
      <Text dimColor>└ </Text>
      <Text color={style.color}>{style.marker}</Text>
      <Text color={style.color}>{'━'.repeat(Math.max(1, columns - fixed))}</Text>
      <Text dimColor>{suffix}</Text>
    </Box>
  )
}

export const register: Register = on => {
  // 主對話最新一則帶文字的回覆列（session.append 的 uuid＝render 的 requestId）
  let lastReply: string | null = null

  // 只收模型回覆：由引擎先篩，使用者貼的圖片等大型內容不會送進 hooks worker
  on('session.append', { door: 'response' }, ($, e, next) => {
    const hasText = e.message.content.some(block => block.type === 'text')

    if (e.agentId === undefined && hasText) {
      lastReply = e.uuid
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  // 回合結束：把結束時間記到最後一則回覆列上，該列重繪時就會在下方畫線
  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined && lastReply !== null) {
      const now: ClosedAt = await $.clock.now()
      await $.state.set({ ...closedAt, id: lastReply }, now)
      lastReply = null
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  // 回覆線：畫在回合最後一則回覆的下方，回覆一結束就出現
  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    const { value } = await $.state.get({ ...closedAt, id: e.requestId })
    const row = await next(e)

    if (value === undefined) {
      return row
    }

    const { Box } = $.ui.resolve(e)

    return (
      <Box flexDirection="column">
        {row}
        {divider($, e, REPLY, clock(value))}
      </Box>
    )
  })

  // 提案線：卡片本身上方加一條線
  on('ui.render', { component: 'AskUserQuestion' }, async ($, e, next) => {
    if (!askedAt.has(e.requestId)) {
      askedAt.set(e.requestId, await $.clock.now())
    }

    const card = await next(e)
    const { Box } = $.ui.resolve(e)

    return (
      <Box flexDirection="column">
        {divider($, e, ASK, clock(askedAt.get(e.requestId)!))}
        {card}
      </Box>
    )
  })
}
