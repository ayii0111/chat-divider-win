import { expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'

const viewport = { columns: 60, rows: 20 }

// 測試裡由底層回一個 engine 節點，代表引擎原本畫的列／卡片
const world = (on: On) => {
  mock.clock(on)
  on('ui.render', () => ({ type: 'engine', ref: 0 }))
}

test('回覆線只畫在回合最後一則回覆的下方', async ($, on) => {
  world(on)
  mock.session(on)
  on('turn.complete', () => ({ text: '' }))

  const reply = (uuid: string) =>
    $.session.append({
      door: 'response',
      origin: { kind: 'model', model: 'test' },
      uuid,
      message: { type: 'assistant', role: 'assistant', content: [{ type: 'text', text: uuid }] },
    })
  const mount = (requestId: string) =>
    $.ui.mount({
      plugin: 'chat-divider',
      surface: 'terminal',
      component: 'AssistantMessage',
      requestId,
      viewport,
      props: { text: requestId, isFirstOfReply: true },
    })

  await reply('first')
  await reply('last')
  await $.turn.complete({ answer: 'last', durationMs: 1, isAborted: false, turnId: 't', reason: 'answer' })

  const last = await mount('last')
  expect(await last.find({ type: 'Text', text: /^◆$/ })).toBeDefined()
  expect(await last.find({ type: 'Text', text: /⏱ \d\d:\d\d:\d\d/ })).toBeDefined()

  const first = await mount('first')
  expect(await first.find({ type: 'Text', text: /^◆$/ })).toBeUndefined()
})

test('提案線畫在選項卡片上方', async ($, on) => {
  world(on)
  const ui = await $.ui.mount({
    plugin: 'chat-divider',
    surface: 'terminal',
    component: 'AskUserQuestion',
    viewport,
    props: { tool: 'AskUserQuestion', questions: [] },
  })

  expect(await ui.find({ type: 'Text', text: /^◇$/ })).toBeDefined()
})
