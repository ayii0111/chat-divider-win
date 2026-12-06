// 回合結束的時間（ms since epoch）
export type ClosedAt = number

declare module 'claude-code' {
  interface PluginState {
    // 每個回覆區塊（AssistantMessage 的 requestId）結束該回合的時間；有值才畫回覆線
    'chat-divider': { closedAt: StateFamily<ClosedAt> }
  }
}
